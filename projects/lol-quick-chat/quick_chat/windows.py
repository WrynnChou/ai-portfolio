import ctypes
import ctypes.wintypes as wt
import threading

from quick_chat.filler import ClipboardBusy
from quick_chat.hotkeys import hotkey_to_win32


user32 = ctypes.WinDLL("user32", use_last_error=True)
kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)

CF_UNICODETEXT = 13
GMEM_MOVEABLE = 0x0002
WM_HOTKEY = 0x0312
WM_QUIT = 0x0012
MOD_NOREPEAT = 0x4000
INPUT_KEYBOARD = 1
KEYEVENTF_KEYUP = 0x0002


class MOUSEINPUT(ctypes.Structure):
    _fields_ = [
        ("dx", wt.LONG),
        ("dy", wt.LONG),
        ("mouseData", wt.DWORD),
        ("dwFlags", wt.DWORD),
        ("time", wt.DWORD),
        ("dwExtraInfo", ctypes.c_size_t),
    ]


class KEYBDINPUT(ctypes.Structure):
    _fields_ = [
        ("wVk", wt.WORD),
        ("wScan", wt.WORD),
        ("dwFlags", wt.DWORD),
        ("time", wt.DWORD),
        ("dwExtraInfo", ctypes.c_size_t),
    ]


class HARDWAREINPUT(ctypes.Structure):
    _fields_ = [("uMsg", wt.DWORD), ("wParamL", wt.WORD), ("wParamH", wt.WORD)]


class INPUTUNION(ctypes.Union):
    _fields_ = [("mi", MOUSEINPUT), ("ki", KEYBDINPUT), ("hi", HARDWAREINPUT)]


class INPUT(ctypes.Structure):
    _fields_ = [("type", wt.DWORD), ("data", INPUTUNION)]


user32.SendInput.argtypes = [wt.UINT, ctypes.POINTER(INPUT), ctypes.c_int]
user32.SendInput.restype = wt.UINT
user32.GetForegroundWindow.argtypes = []
user32.GetForegroundWindow.restype = wt.HWND
user32.GetWindowTextLengthW.argtypes = [wt.HWND]
user32.GetWindowTextLengthW.restype = ctypes.c_int
user32.GetWindowTextW.argtypes = [wt.HWND, wt.LPWSTR, ctypes.c_int]
user32.GetWindowTextW.restype = ctypes.c_int
user32.OpenClipboard.argtypes = [wt.HWND]
user32.OpenClipboard.restype = wt.BOOL
user32.CloseClipboard.argtypes = []
user32.CloseClipboard.restype = wt.BOOL
user32.EmptyClipboard.argtypes = []
user32.EmptyClipboard.restype = wt.BOOL
user32.SetClipboardData.argtypes = [wt.UINT, wt.HANDLE]
user32.SetClipboardData.restype = wt.HANDLE
kernel32.GlobalAlloc.argtypes = [wt.UINT, ctypes.c_size_t]
kernel32.GlobalAlloc.restype = wt.HGLOBAL
kernel32.GlobalLock.argtypes = [wt.HGLOBAL]
kernel32.GlobalLock.restype = wt.LPVOID
kernel32.GlobalUnlock.argtypes = [wt.HGLOBAL]
kernel32.GlobalUnlock.restype = wt.BOOL
kernel32.GlobalFree.argtypes = [wt.HGLOBAL]
kernel32.GlobalFree.restype = wt.HGLOBAL

user32.RegisterHotKey.argtypes = [wt.HWND, ctypes.c_int, wt.UINT, wt.UINT]
user32.RegisterHotKey.restype = wt.BOOL
user32.UnregisterHotKey.argtypes = [wt.HWND, ctypes.c_int]
user32.UnregisterHotKey.restype = wt.BOOL
user32.GetMessageW.argtypes = [wt.LPMSG, wt.HWND, wt.UINT, wt.UINT]
user32.GetMessageW.restype = wt.BOOL
user32.PostThreadMessageW.argtypes = [wt.DWORD, wt.UINT, wt.WPARAM, wt.LPARAM]
user32.PostThreadMessageW.restype = wt.BOOL
kernel32.GetCurrentThreadId.argtypes = []
kernel32.GetCurrentThreadId.restype = wt.DWORD


class WindowsWindowGuard:
    def __init__(self, test_notepad=False):
        self.test_notepad = test_notepad

    def is_game_foreground(self):
        hwnd = user32.GetForegroundWindow()
        length = user32.GetWindowTextLengthW(hwnd)
        title = ctypes.create_unicode_buffer(length + 1)
        user32.GetWindowTextW(hwnd, title, length + 1)
        value = title.value.lower()
        if "league of legends" in value:
            return True
        return self.test_notepad and ("notepad" in value or "记事本" in value)


class WindowsClipboard:
    def set_text(self, text):
        if not user32.OpenClipboard(None):
            raise ClipboardBusy(f"OpenClipboard 失败：{ctypes.get_last_error()}")
        handle = None
        try:
            if not user32.EmptyClipboard():
                raise ClipboardBusy(f"EmptyClipboard 失败：{ctypes.get_last_error()}")
            size = (len(text) + 1) * ctypes.sizeof(ctypes.c_wchar)
            handle = kernel32.GlobalAlloc(GMEM_MOVEABLE, size)
            if not handle:
                raise MemoryError("无法分配剪贴板内存")
            pointer = kernel32.GlobalLock(handle)
            if not pointer:
                kernel32.GlobalFree(handle)
                handle = None
                raise MemoryError("无法锁定剪贴板内存")
            ctypes.memmove(pointer, ctypes.c_wchar_p(text), size)
            kernel32.GlobalUnlock(handle)
            if not user32.SetClipboardData(CF_UNICODETEXT, handle):
                error = ctypes.get_last_error()
                kernel32.GlobalFree(handle)
                handle = None
                raise ClipboardBusy(f"SetClipboardData 失败：{error}")
            handle = None
        finally:
            if handle is not None:
                kernel32.GlobalFree(handle)
            user32.CloseClipboard()


class WindowsKeyboard:
    @staticmethod
    def _keyboard_input(vk, down):
        event = INPUT()
        event.type = INPUT_KEYBOARD
        event.data.ki.wVk = vk
        event.data.ki.dwFlags = 0 if down else KEYEVENTF_KEYUP
        return event

    @classmethod
    def _send(cls, events):
        expected = len(events)
        array = (INPUT * expected)(*events)
        ctypes.set_last_error(0)
        inserted = user32.SendInput(expected, array, ctypes.sizeof(INPUT))
        if inserted == expected:
            return
        error = ctypes.get_last_error()
        cleanup_error = None
        if 0 < inserted < expected:
            pressed = {}
            for event in events[:inserted]:
                vk = event.data.ki.wVk
                if event.data.ki.dwFlags & KEYEVENTF_KEYUP:
                    pressed.pop(vk, None)
                else:
                    pressed[vk] = None
            cleanup = [cls._keyboard_input(vk, False) for vk in reversed(pressed)]
            if cleanup:
                cleanup_array = (INPUT * len(cleanup))(*cleanup)
                ctypes.set_last_error(0)
                cleanup_inserted = user32.SendInput(len(cleanup), cleanup_array, ctypes.sizeof(INPUT))
                if cleanup_inserted != len(cleanup):
                    cleanup_error = (
                        f"；按键释放失败：应插入 {len(cleanup)} 个事件，"
                        f"实际插入 {cleanup_inserted}/{len(cleanup)}，错误 {ctypes.get_last_error()}"
                    )
        message = f"模拟键盘输入失败：应插入 {expected} 个事件，实际插入 {inserted}/{expected}，错误 {error}"
        raise RuntimeError(message + (cleanup_error or ""))

    def tap_enter(self):
        self._send([
            self._keyboard_input(0x0D, True),
            self._keyboard_input(0x0D, False),
        ])

    def paste(self):
        self._send([
            self._keyboard_input(0x11, True),
            self._keyboard_input(0x56, True),
            self._keyboard_input(0x56, False),
            self._keyboard_input(0x11, False),
        ])


class WindowsHotkeyService:
    def __init__(self, callback):
        self.callback = callback
        self.bindings = {}
        self.registered = []
        self.errors = {}
        self.thread = None
        self.thread_id = None
        self.ready = threading.Event()

    def start(self, bindings):
        self.stop()
        self.bindings = dict(bindings)
        self.registered = []
        self.errors = {}
        self.ready = threading.Event()
        self.thread = threading.Thread(target=self._run, name="lol-hotkeys", daemon=True)
        self.thread.start()
        if not self.ready.wait(5):
            self.stop()
            raise RuntimeError("热键线程启动超时")
        return dict(self.errors)

    def _run(self):
        self.thread_id = kernel32.GetCurrentThreadId()
        try:
            for entry_id, hotkey in self.bindings.items():
                try:
                    vk, modifiers = hotkey_to_win32(hotkey)
                    if not user32.RegisterHotKey(None, entry_id, modifiers | MOD_NOREPEAT, vk):
                        raise OSError(ctypes.get_last_error(), "RegisterHotKey 失败")
                    self.registered.append(entry_id)
                except (OSError, ValueError) as error:
                    self.errors[entry_id] = str(error)
            self.ready.set()
            message = wt.MSG()
            while True:
                result = user32.GetMessageW(ctypes.byref(message), None, 0, 0)
                if result == -1:
                    raise OSError(ctypes.get_last_error(), "GetMessageW 失败")
                if result == 0:
                    break
                if message.message == WM_HOTKEY:
                    self.callback(message.wParam)
        except Exception as error:
            self.errors[0] = str(error)
            self.ready.set()
        finally:
            for entry_id in self.registered:
                user32.UnregisterHotKey(None, entry_id)
            self.registered.clear()

    def stop(self):
        thread = self.thread
        if thread is None:
            self.thread_id = None
            return
        if thread.is_alive():
            if not self.thread_id:
                raise RuntimeError("热键线程尚未就绪")
            if not user32.PostThreadMessageW(self.thread_id, WM_QUIT, 0, 0):
                self.errors[0] = f"PostThreadMessageW 失败：{ctypes.get_last_error()}"
            thread.join(3)
            if thread.is_alive():
                raise RuntimeError("热键线程停止超时")
        else:
            thread.join()
        self.thread = None
        self.thread_id = None
