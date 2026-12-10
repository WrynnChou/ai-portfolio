"""Launch the packaged app, capture its own window, and close it safely."""

import argparse
import ctypes
from ctypes import wintypes
import os
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
WINDOW_TIMEOUT_SECONDS = 25
CLOSE_TIMEOUT_SECONDS = 10
WM_CLOSE = 0x0010
TH32CS_SNAPPROCESS = 0x00000002


class PROCESSENTRY32W(ctypes.Structure):
    _fields_ = [
        ("dwSize", wintypes.DWORD),
        ("cntUsage", wintypes.DWORD),
        ("th32ProcessID", wintypes.DWORD),
        ("th32DefaultHeapID", ctypes.c_size_t),
        ("th32ModuleID", wintypes.DWORD),
        ("cntThreads", wintypes.DWORD),
        ("th32ParentProcessID", wintypes.DWORD),
        ("pcPriClassBase", wintypes.LONG),
        ("dwFlags", wintypes.DWORD),
        ("szExeFile", wintypes.WCHAR * 260),
    ]


def is_app_title(title: str) -> bool:
    """Accept the required or Task 2 title, but never a startup error dialog."""
    if "启动失败" in title:
        return False
    return "LOL 一键喊话" in title or "LOL 一键填词" in title


def isolated_environment() -> dict[str, str]:
    env = os.environ.copy()
    env["LOL_QUICK_CHAT_CONFIG"] = str(ROOT / ".verification" / "exe-config.json")
    return env


def configure_user32():
    if sys.platform != "win32":
        raise RuntimeError("EXE smoke verification requires Windows")
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.SetProcessDPIAware()
    user32.EnumWindowsProc = ctypes.WINFUNCTYPE(
        wintypes.BOOL, wintypes.HWND, wintypes.LPARAM
    )
    user32.EnumWindows.argtypes = [user32.EnumWindowsProc, wintypes.LPARAM]
    user32.EnumWindows.restype = wintypes.BOOL
    user32.GetWindowThreadProcessId.argtypes = [
        wintypes.HWND,
        ctypes.POINTER(wintypes.DWORD),
    ]
    user32.GetWindowThreadProcessId.restype = wintypes.DWORD
    user32.GetWindowTextLengthW.argtypes = [wintypes.HWND]
    user32.GetWindowTextLengthW.restype = ctypes.c_int
    user32.GetWindowTextW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
    user32.GetWindowTextW.restype = ctypes.c_int
    user32.IsWindowVisible.argtypes = [wintypes.HWND]
    user32.IsWindowVisible.restype = wintypes.BOOL
    user32.GetWindowRect.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.RECT)]
    user32.GetWindowRect.restype = wintypes.BOOL
    user32.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
    user32.ShowWindow.restype = wintypes.BOOL
    user32.BringWindowToTop.argtypes = [wintypes.HWND]
    user32.BringWindowToTop.restype = wintypes.BOOL
    user32.SetForegroundWindow.argtypes = [wintypes.HWND]
    user32.SetForegroundWindow.restype = wintypes.BOOL
    user32.SetWindowPos.argtypes = [
        wintypes.HWND,
        wintypes.HWND,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_int,
        ctypes.c_int,
        wintypes.UINT,
    ]
    user32.SetWindowPos.restype = wintypes.BOOL
    user32.PostMessageW.argtypes = [
        wintypes.HWND,
        wintypes.UINT,
        wintypes.WPARAM,
        wintypes.LPARAM,
    ]
    user32.PostMessageW.restype = wintypes.BOOL
    user32.IsWindow.argtypes = [wintypes.HWND]
    user32.IsWindow.restype = wintypes.BOOL
    return user32


def snapshot_processes() -> list[tuple[int, int, str]]:
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel32.CreateToolhelp32Snapshot.argtypes = [wintypes.DWORD, wintypes.DWORD]
    kernel32.CreateToolhelp32Snapshot.restype = wintypes.HANDLE
    kernel32.Process32FirstW.argtypes = [
        wintypes.HANDLE,
        ctypes.POINTER(PROCESSENTRY32W),
    ]
    kernel32.Process32FirstW.restype = wintypes.BOOL
    kernel32.Process32NextW.argtypes = [
        wintypes.HANDLE,
        ctypes.POINTER(PROCESSENTRY32W),
    ]
    kernel32.Process32NextW.restype = wintypes.BOOL
    kernel32.CloseHandle.argtypes = [wintypes.HANDLE]
    kernel32.CloseHandle.restype = wintypes.BOOL
    snapshot = kernel32.CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)
    if snapshot == wintypes.HANDLE(-1).value:
        raise ctypes.WinError(ctypes.get_last_error())
    rows = []
    try:
        entry = PROCESSENTRY32W()
        entry.dwSize = ctypes.sizeof(entry)
        success = kernel32.Process32FirstW(snapshot, ctypes.byref(entry))
        while success:
            rows.append((entry.th32ProcessID, entry.th32ParentProcessID, entry.szExeFile))
            success = kernel32.Process32NextW(snapshot, ctypes.byref(entry))
    finally:
        kernel32.CloseHandle(snapshot)
    return rows


def process_tree_ids(root_pid: int, rows) -> set[int]:
    """Return only the launcher and its descendants, including onefile children."""
    children = {}
    for pid, parent_pid, _name in rows:
        children.setdefault(parent_pid, set()).add(pid)
    owned = {root_pid}
    pending = [root_pid]
    while pending:
        for child_pid in children.get(pending.pop(), ()):
            if child_pid not in owned:
                owned.add(child_pid)
                pending.append(child_pid)
    return owned


def wait_for_owned_exit(process_ids: set[int], timeout: float) -> set[int]:
    """Return the owned PIDs still running when the bounded wait ends."""
    owned = set(process_ids)
    deadline = time.monotonic() + timeout
    while True:
        running = {pid for pid, _parent_pid, _name in snapshot_processes()}
        remaining = owned & running
        if not remaining or time.monotonic() >= deadline:
            return remaining
        time.sleep(0.1)


def terminate_process(pid: int) -> None:
    """Terminate one tracked process; an already-exited PID is success."""
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel32.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
    kernel32.OpenProcess.restype = wintypes.HANDLE
    kernel32.TerminateProcess.argtypes = [wintypes.HANDLE, wintypes.UINT]
    kernel32.TerminateProcess.restype = wintypes.BOOL
    kernel32.CloseHandle.argtypes = [wintypes.HANDLE]
    kernel32.CloseHandle.restype = wintypes.BOOL
    handle = kernel32.OpenProcess(0x0001, False, pid)  # PROCESS_TERMINATE
    if not handle:
        error = ctypes.get_last_error()
        if error == 87:  # ERROR_INVALID_PARAMETER: process no longer exists
            return
        raise ctypes.WinError(error)
    try:
        if not kernel32.TerminateProcess(handle, 1):
            raise ctypes.WinError(ctypes.get_last_error())
    finally:
        kernel32.CloseHandle(handle)


def window_title(user32, hwnd) -> str:
    length = user32.GetWindowTextLengthW(hwnd)
    buffer = ctypes.create_unicode_buffer(length + 1)
    user32.GetWindowTextW(hwnd, buffer, len(buffer))
    return buffer.value


def owned_windows(user32, process_ids: set[int]):
    windows = []

    def callback(hwnd, _lparam):
        if not user32.IsWindowVisible(hwnd):
            return True
        owner_pid = wintypes.DWORD()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(owner_pid))
        if owner_pid.value in process_ids:
            windows.append((hwnd, window_title(user32, hwnd), owner_pid.value))
        return True

    enum_callback = user32.EnumWindowsProc(callback)
    if not user32.EnumWindows(enum_callback, 0):
        raise ctypes.WinError(ctypes.get_last_error())
    return windows


def find_app_window(user32, process_ids: set[int]):
    matches = []
    for hwnd, title, owner_pid in owned_windows(user32, process_ids):
        if "启动失败" in title:
            matches.append((hwnd, title, owner_pid, True))
        elif is_app_title(title):
            matches.append((hwnd, title, owner_pid, False))
    if not matches:
        return None
    hwnd, title, owner_pid, is_error = next(
        (match for match in matches if match[3]), matches[0]
    )
    if is_error:
        raise RuntimeError(f"Packaged app displayed a startup error: {title}")
    return hwnd, title, owner_pid


def wait_for_app_window(process, user32, owned_pids=None):
    if owned_pids is None:
        owned_pids = {process.pid}
    deadline = time.monotonic() + WINDOW_TIMEOUT_SECONDS
    while time.monotonic() < deadline:
        owned_pids.update(process_tree_ids(process.pid, snapshot_processes()))
        returncode = process.poll()
        if returncode is not None:
            raise RuntimeError(
                f"Packaged app exited before showing its window (code {returncode})"
            )
        match = find_app_window(user32, owned_pids)
        if match is not None:
            return match
        time.sleep(0.1)
    raise TimeoutError(
        "No app window owned by the launched onefile process tree appeared "
        f"within {WINDOW_TIMEOUT_SECONDS} seconds"
    )


def capture_window(user32, hwnd, screenshot: Path) -> Path:
    user32.ShowWindow(hwnd, 9)  # SW_RESTORE
    user32.BringWindowToTop(hwnd)
    user32.SetForegroundWindow(hwnd)
    time.sleep(1.0)
    if not user32.SetWindowPos(hwnd, wintypes.HWND(-1), 0, 0, 0, 0, 0x0001 | 0x0002):
        raise ctypes.WinError(ctypes.get_last_error())
    user32.SetForegroundWindow(hwnd)
    time.sleep(1.0)
    rect = wintypes.RECT()
    if not user32.GetWindowRect(hwnd, ctypes.byref(rect)):
        raise ctypes.WinError(ctypes.get_last_error())
    width = rect.right - rect.left
    height = rect.bottom - rect.top
    if width <= 0 or height <= 0:
        raise RuntimeError(f"Invalid app window bounds: {width}x{height}")

    from PIL import ImageGrab

    screenshot = screenshot.resolve()
    screenshot.parent.mkdir(parents=True, exist_ok=True)
    image = ImageGrab.grab(
        bbox=(rect.left, rect.top, rect.right, rect.bottom), all_screens=True
    )
    image.save(screenshot, format="PNG")
    if not screenshot.is_file() or screenshot.stat().st_size == 0:
        raise RuntimeError(f"Screenshot was not created: {screenshot}")
    return screenshot


def close_app(process, user32, hwnd) -> int:
    if not user32.PostMessageW(hwnd, WM_CLOSE, 0, 0):
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        returncode = process.wait(timeout=CLOSE_TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired as error:
        raise TimeoutError(
            f"Packaged app did not close within {CLOSE_TIMEOUT_SECONDS} seconds"
        ) from error
    if returncode != 0:
        raise RuntimeError(f"Packaged app exited with code {returncode} after WM_CLOSE")
    return returncode


def close_owned_windows(user32, process_ids: set[int]) -> None:
    for hwnd, _title, _pid in owned_windows(user32, process_ids):
        user32.PostMessageW(hwnd, WM_CLOSE, 0, 0)


def cleanup_process(process, user32, owned_pids: set[int]) -> None:
    """Close and, if necessary, terminate the complete tracked onefile tree."""
    if process is None:
        return
    owned_pids = set(owned_pids)
    owned_pids.add(process.pid)
    try:
        close_owned_windows(user32, owned_pids)
    except Exception:
        # Termination below must still run if enumeration or WM_CLOSE fails.
        pass

    remaining = wait_for_owned_exit(owned_pids, 2)
    if remaining:
        for pid in sorted(remaining, reverse=True):
            try:
                terminate_process(pid)
            except OSError:
                # Continue with every other owned PID; the final liveness check
                # reports any survivors instead of masking them behind one error.
                pass
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            pass
        remaining = wait_for_owned_exit(owned_pids, 5)
    if remaining:
        raise RuntimeError(
            "Owned processes remain after cleanup: " + ", ".join(map(str, sorted(remaining)))
        )


def run_smoke(exe_path: Path, screenshot_path: Path) -> None:
    exe = exe_path.resolve()
    if not exe.is_file():
        raise FileNotFoundError(f"EXE not found: {exe}")
    user32 = configure_user32()
    process = None
    owned_pids = set()
    try:
        process = subprocess.Popen(
            [str(exe)], cwd=exe.parent, env=isolated_environment()
        )
        owned_pids.add(process.pid)
        hwnd, title, window_pid = wait_for_app_window(process, user32, owned_pids)
        print(f"Window: {title} (PID {window_pid}, launcher PID {process.pid})")
        screenshot = capture_window(user32, hwnd, screenshot_path)
        print(f"Screenshot: {screenshot}")
        returncode = close_app(process, user32, hwnd)
        print(f"Process exit code: {returncode}")
    finally:
        cleanup_process(process, user32, owned_pids)


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("exe_path", type=Path)
    parser.add_argument("screenshot_path", type=Path)
    args = parser.parse_args(argv)
    try:
        run_smoke(args.exe_path, args.screenshot_path)
    except Exception as error:
        print(f"SMOKE FAILED: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
