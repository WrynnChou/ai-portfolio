import argparse
import tkinter as tk
from pathlib import Path

from quick_chat.app import QuickChatApp
from quick_chat.runtime_paths import resolve_config_path


def main():
    parser = argparse.ArgumentParser(description="LOL 一键填词：只填入，不自动发送")
    parser.add_argument("--test-notepad", action="store_true", help="允许在记事本中测试，正常模式请勿使用")
    args = parser.parse_args()
    root = tk.Tk()
    QuickChatApp(root, resolve_config_path(Path(__file__)), args.test_notepad)
    root.mainloop()


if __name__ == "__main__":
    main()
