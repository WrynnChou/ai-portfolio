import ctypes
import ctypes.wintypes as wt
import queue
import threading
import unittest
from unittest.mock import patch

from quick_chat import windows as win
from quick_chat.filler import ChatFiller, ClipboardBusy


class FakeWindow:
    def __init__(self, foreground=True):
        self.foreground = foreground
    def is_game_foreground(self):
        return self.foreground


class FakeClipboard:
    def __init__(self, log, failures=0):
        self.log, self.failures = log, failures
    def set_text(self, text):
        if self.failures:
            self.failures -= 1
            raise ClipboardBusy("占用")
        self.log.append(("clipboard", text))


class FakeKeyboard:
    def __init__(self, log):
        self.log = log
    def tap_enter(self):
        self.log.append(("enter",))
    def paste(self):
        self.log.append(("paste",))


class FillerTests(unittest.TestCase):
    def make_filler(self, foreground=True, failures=0):
        log = []
        filler = ChatFiller(FakeWindow(foreground), FakeClipboard(log, failures), FakeKeyboard(log), lambda _: None)
        return filler, log

    def test_exact_sequence_has_no_final_enter(self):
        filler, log = self.make_filler()
        result = filler.fill("你好")
        self.assertTrue(result.ok)
        self.assertEqual(log, [("clipboard", "你好"), ("enter",), ("paste",)])

    def test_rejects_empty_text_and_non_game_window(self):
        for foreground, text in ((True, "  "), (False, "你好")):
            filler, log = self.make_filler(foreground)
            self.assertFalse(filler.fill(text).ok)
            self.assertEqual(log, [])

    def test_clipboard_failure_never_presses_enter(self):
        filler, log = self.make_filler(failures=3)
        self.assertFalse(filler.fill("你好").ok)
        self.assertEqual(log, [])

    def test_multiline_becomes_single_line(self):
        filler, log = self.make_filler()
        filler.fill("第一行\n第二行")
        self.assertEqual(log[0], ("clipboard", "第一行 第二行"))


class FakeWindowAPI:
    def __init__(self, title):
        self.title = title
        self.hwnd = 0x1ABCDEF01
        self.foreground_calls = 0
        self.text_calls = []

    def GetForegroundWindow(self):
        self.foreground_calls += 1
        return self.hwnd

    def GetWindowTextLengthW(self, hwnd):
        self.text_calls.append(("length", hwnd))
        return len(self.title)

    def GetWindowTextW(self, hwnd, buffer, size):
        self.text_calls.append(("text", hwnd, size))
        buffer.value = self.title
        return len(self.title)


class FakeClipboardUser32:
    def __init__(self):
        self.open_result = True
        self.empty_result = True
        self.set_data_result = True
        self.open_calls = []
        self.empty_calls = 0
        self.close_calls = 0
        self.set_data_calls = []

    def OpenClipboard(self, hwnd):
        self.open_calls.append(hwnd)
        return self.open_result

    def EmptyClipboard(self):
        self.empty_calls += 1
        return self.empty_result

    def CloseClipboard(self):
        self.close_calls += 1
        return True

    def SetClipboardData(self, format_id, handle):
        self.set_data_calls.append((format_id, handle))
        return self.set_data_result


class FakeClipboardKernel32:
    def __init__(self):
        self.handle = 0x1ABCDEF01
        self.alloc_failure = False
        self.lock_failure = False
        self.allocations = []
        self.locks = []
        self.unlocks = []
        self.frees = []
        self.buffer = None

    def GlobalAlloc(self, flags, size):
        self.allocations.append((flags, size))
        return None if self.alloc_failure else self.handle

    def GlobalLock(self, handle):
        self.locks.append(handle)
        if self.lock_failure:
            return None
        size = self.allocations[-1][1]
        self.buffer = ctypes.create_unicode_buffer(size // ctypes.sizeof(ctypes.c_wchar))
        return ctypes.addressof(self.buffer)

    def GlobalUnlock(self, handle):
        self.unlocks.append(handle)
        return True

    def GlobalFree(self, handle):
        self.frees.append(handle)
        return None


class FakeKeyboardAPI:
    def __init__(self, results=None, error=0):
        self.results = list(results or [])
        self.error = error
        self.events = []
        self.send_calls = []

    def keybd_event(self, vk, scan, flags, extra):
        self.events.append((vk, scan, flags, extra))
        ctypes.set_last_error(self.error)

    def SendInput(self, count, pointer, size):
        events = [
            (pointer[index].type, pointer[index].data.ki.wVk, pointer[index].data.ki.dwFlags)
            for index in range(count)
        ]
        self.send_calls.append({"count": count, "size": size, "events": events})
        inserted = self.results.pop(0) if self.results else count
        ctypes.set_last_error(self.error if inserted != count else 0)
        return inserted


class FakeHotkeyUser32:
    def __init__(self, fail_ids=()):
        self.fail_ids = set(fail_ids)
        self.messages = queue.Queue()
        self.registrations = []
        self.unregistrations = []
        self.posts = []

    def RegisterHotKey(self, hwnd, entry_id, modifiers, vk):
        self.registrations.append((hwnd, entry_id, modifiers, vk))
        if entry_id in self.fail_ids:
            ctypes.set_last_error(5)
            return False
        ctypes.set_last_error(0)
        return True

    def UnregisterHotKey(self, hwnd, entry_id):
        self.unregistrations.append((hwnd, entry_id))
        return True

    def GetMessageW(self, pointer, hwnd, min_message, max_message):
        message_id, wparam = self.messages.get()
        if message_id == win.WM_QUIT:
            return 0
        message = ctypes.cast(pointer, ctypes.POINTER(wt.MSG)).contents
        message.message = message_id
        message.wParam = wparam
        return 1

    def PostThreadMessageW(self, thread_id, message_id, wparam, lparam):
        self.posts.append((thread_id, message_id, wparam, lparam))
        self.messages.put((message_id, wparam))
        return True

    def emit(self, entry_id):
        self.messages.put((win.WM_HOTKEY, entry_id))


class FakeHotkeyKernel32:
    @staticmethod
    def GetCurrentThreadId():
        return threading.get_native_id()


class WindowsAdapterTests(unittest.TestCase):
    def test_win32_declarations_preserve_64_bit_values(self):
        self.assertEqual(win.user32.SetClipboardData.argtypes, [wt.UINT, wt.HANDLE])
        self.assertEqual(win.user32.SetClipboardData.restype, wt.HANDLE)
        self.assertEqual(win.kernel32.GlobalAlloc.argtypes, [wt.UINT, ctypes.c_size_t])
        self.assertEqual(win.kernel32.GlobalAlloc.restype, wt.HGLOBAL)
        self.assertEqual(win.kernel32.GlobalLock.restype, wt.LPVOID)
        self.assertEqual(win.user32.RegisterHotKey.argtypes, [wt.HWND, ctypes.c_int, wt.UINT, wt.UINT])
        self.assertEqual(win.user32.GetMessageW.argtypes, [wt.LPMSG, wt.HWND, wt.UINT, wt.UINT])
        self.assertEqual(win.user32.PostThreadMessageW.argtypes, [wt.DWORD, wt.UINT, wt.WPARAM, wt.LPARAM])
        self.assertEqual(win.kernel32.GetCurrentThreadId.restype, wt.DWORD)

    def test_window_guard_recognizes_game_without_truncating_hwnd(self):
        api = FakeWindowAPI("LEAGUE OF LEGENDS")
        with patch.object(win, "user32", api):
            self.assertTrue(win.WindowsWindowGuard().is_game_foreground())
        self.assertEqual(api.text_calls, [("length", api.hwnd), ("text", api.hwnd, len(api.title) + 1)])

    def test_window_guard_notepad_requires_test_mode(self):
        api = FakeWindowAPI("记事本")
        with patch.object(win, "user32", api):
            self.assertFalse(win.WindowsWindowGuard().is_game_foreground())
            self.assertTrue(win.WindowsWindowGuard(test_notepad=True).is_game_foreground())

    def test_clipboard_success_transfers_unicode_buffer_ownership(self):
        user32 = FakeClipboardUser32()
        kernel32 = FakeClipboardKernel32()
        with patch.object(win, "user32", user32), patch.object(win, "kernel32", kernel32):
            win.WindowsClipboard().set_text("你好")
        self.assertEqual(kernel32.buffer.value, "你好")
        self.assertEqual(kernel32.allocations, [(win.GMEM_MOVEABLE, 3 * ctypes.sizeof(ctypes.c_wchar))])
        self.assertEqual(kernel32.unlocks, [kernel32.handle])
        self.assertEqual(user32.set_data_calls, [(win.CF_UNICODETEXT, kernel32.handle)])
        self.assertEqual(kernel32.frees, [])
        self.assertEqual(user32.close_calls, 1)

    def test_clipboard_open_failure_does_not_close_or_allocate(self):
        user32 = FakeClipboardUser32()
        user32.open_result = False
        kernel32 = FakeClipboardKernel32()
        with patch.object(win, "user32", user32), patch.object(win, "kernel32", kernel32):
            with self.assertRaises(ClipboardBusy):
                win.WindowsClipboard().set_text("你好")
        self.assertEqual(user32.close_calls, 0)
        self.assertEqual(kernel32.allocations, [])

    def test_clipboard_empty_failure_closes_without_allocating(self):
        user32 = FakeClipboardUser32()
        user32.empty_result = False
        kernel32 = FakeClipboardKernel32()
        with patch.object(win, "user32", user32), patch.object(win, "kernel32", kernel32):
            with self.assertRaises(ClipboardBusy):
                win.WindowsClipboard().set_text("你好")
        self.assertEqual(user32.close_calls, 1)
        self.assertEqual(kernel32.allocations, [])

    def test_clipboard_allocation_failure_closes_without_free(self):
        user32 = FakeClipboardUser32()
        kernel32 = FakeClipboardKernel32()
        kernel32.alloc_failure = True
        with patch.object(win, "user32", user32), patch.object(win, "kernel32", kernel32):
            with self.assertRaises(MemoryError):
                win.WindowsClipboard().set_text("你好")
        self.assertEqual(user32.close_calls, 1)
        self.assertEqual(kernel32.frees, [])

    def test_clipboard_lock_failure_frees_once_and_closes(self):
        user32 = FakeClipboardUser32()
        kernel32 = FakeClipboardKernel32()
        kernel32.lock_failure = True
        with patch.object(win, "user32", user32), patch.object(win, "kernel32", kernel32):
            with self.assertRaises(MemoryError):
                win.WindowsClipboard().set_text("你好")
        self.assertEqual(kernel32.frees, [kernel32.handle])
        self.assertEqual(user32.close_calls, 1)

    def test_clipboard_set_data_failure_frees_once_and_closes(self):
        user32 = FakeClipboardUser32()
        kernel32 = FakeClipboardKernel32()
        user32.set_data_result = False
        with patch.object(win, "user32", user32), patch.object(win, "kernel32", kernel32):
            with self.assertRaises(ClipboardBusy):
                win.WindowsClipboard().set_text("你好")
        self.assertEqual(kernel32.frees, [kernel32.handle])
        self.assertEqual(user32.close_calls, 1)

    def test_input_structure_matches_win32_64_bit_layout(self):
        self.assertTrue(hasattr(win, "INPUT"), "缺少 Win32 INPUT 结构")
        pointer_size = ctypes.sizeof(ctypes.c_void_p)
        expected_sizes = (32, 24, 8, 40, 8) if pointer_size == 8 else (24, 16, 8, 28, 4)
        self.assertEqual(ctypes.sizeof(win.MOUSEINPUT), expected_sizes[0])
        self.assertEqual(ctypes.sizeof(win.KEYBDINPUT), expected_sizes[1])
        self.assertEqual(ctypes.sizeof(win.HARDWAREINPUT), expected_sizes[2])
        self.assertEqual(ctypes.sizeof(win.INPUT), expected_sizes[3])
        self.assertEqual(win.INPUT.data.offset, expected_sizes[4])
        self.assertEqual(ctypes.sizeof(win.INPUTUNION), expected_sizes[0])

    def test_keyboard_emits_exact_enter_and_ctrl_v_sendinput_batches(self):
        api = FakeKeyboardAPI()
        with patch.object(win, "user32", api):
            keyboard = win.WindowsKeyboard()
            keyboard.tap_enter()
            keyboard.paste()
        self.assertEqual([call["count"] for call in api.send_calls], [2, 4])
        self.assertTrue(all(call["size"] == ctypes.sizeof(win.INPUT) for call in api.send_calls))
        self.assertEqual(
            [event for call in api.send_calls for event in call["events"]],
            [
                (1, 0x0D, 0),
                (1, 0x0D, win.KEYEVENTF_KEYUP),
                (1, 0x11, 0),
                (1, 0x56, 0),
                (1, 0x56, win.KEYEVENTF_KEYUP),
                (1, 0x11, win.KEYEVENTF_KEYUP),
            ],
        )
        self.assertEqual(api.events, [])

    def test_keyboard_rejects_zero_inserted_events(self):
        for method_name in ("tap_enter", "paste"):
            with self.subTest(method=method_name):
                api = FakeKeyboardAPI(results=[0], error=5)
                with patch.object(win, "user32", api):
                    with self.assertRaises(RuntimeError) as caught:
                        getattr(win.WindowsKeyboard(), method_name)()
                self.assertIn("实际插入 0", str(caught.exception))
                self.assertEqual(len(api.send_calls), 1)

    def test_keyboard_rejects_partial_enter_and_releases_key(self):
        api = FakeKeyboardAPI(results=[1, 1])
        with patch.object(win, "user32", api):
            with self.assertRaises(RuntimeError) as caught:
                win.WindowsKeyboard().tap_enter()
        self.assertIn("实际插入 1/2", str(caught.exception))
        self.assertEqual(
            api.send_calls[1]["events"],
            [(1, 0x0D, win.KEYEVENTF_KEYUP)],
        )

    def test_paste_partial_writes_release_all_pressed_keys(self):
        cases = {
            1: [(1, 0x11, win.KEYEVENTF_KEYUP)],
            2: [
                (1, 0x56, win.KEYEVENTF_KEYUP),
                (1, 0x11, win.KEYEVENTF_KEYUP),
            ],
            3: [(1, 0x11, win.KEYEVENTF_KEYUP)],
        }
        for inserted, cleanup in cases.items():
            with self.subTest(inserted=inserted):
                api = FakeKeyboardAPI(results=[inserted])
                with patch.object(win, "user32", api):
                    with self.assertRaises(RuntimeError) as caught:
                        win.WindowsKeyboard().paste()
                self.assertIn(f"实际插入 {inserted}/4", str(caught.exception))
                self.assertEqual(api.send_calls[1]["events"], cleanup)

    def test_hotkey_thread_dispatches_callback_and_unregisters_on_stop(self):
        api = FakeHotkeyUser32()
        received = []
        called = threading.Event()

        def callback(entry_id):
            received.append(entry_id)
            called.set()

        service = win.WindowsHotkeyService(callback)
        with patch.object(win, "user32", api), patch.object(win, "kernel32", FakeHotkeyKernel32()):
            try:
                self.assertEqual(service.start({7: "Ctrl+Alt+1"}), {})
                thread = service.thread
                api.emit(7)
                self.assertTrue(called.wait(1))
            finally:
                service.stop()
        self.assertEqual(received, [7])
        self.assertEqual(api.registrations, [(None, 7, 0x0001 | 0x0002 | win.MOD_NOREPEAT, ord("1"))])
        self.assertEqual(api.unregistrations, [(None, 7)])
        self.assertFalse(thread.is_alive())
        self.assertEqual(len(api.posts), 1)
        service.stop()
        self.assertEqual(len(api.posts), 1)

    def test_hotkey_registration_failures_are_isolated_and_cleaned_up(self):
        api = FakeHotkeyUser32(fail_ids={2})
        service = win.WindowsHotkeyService(lambda entry_id: None)
        with patch.object(win, "user32", api), patch.object(win, "kernel32", FakeHotkeyKernel32()):
            try:
                errors = service.start({1: "Ctrl+Alt+1", 2: "Ctrl+Alt+2", 3: "invalid"})
            finally:
                service.stop()
        self.assertIn(2, errors)
        self.assertIn(3, errors)
        self.assertNotIn(1, errors)
        self.assertEqual([call[1] for call in api.registrations], [1, 2])
        self.assertEqual(api.unregistrations, [(None, 1)])

    def test_hotkey_callback_failure_releases_registration(self):
        api = FakeHotkeyUser32()
        called = threading.Event()

        def callback(entry_id):
            called.set()
            raise RuntimeError("callback failed")

        service = win.WindowsHotkeyService(callback)
        with patch.object(win, "user32", api), patch.object(win, "kernel32", FakeHotkeyKernel32()):
            try:
                service.start({4: "Shift+F9"})
                thread = service.thread
                api.emit(4)
                self.assertTrue(called.wait(1))
                thread.join(1)
                self.assertFalse(thread.is_alive())
                self.assertIn("callback failed", service.errors[0])
            finally:
                service.stop()
        self.assertEqual(api.unregistrations, [(None, 4)])


if __name__ == "__main__":
    unittest.main()
