"""LOL 一键喊话：Windows 双击启动入口。"""

import sys
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def show_startup_error(error: BaseException) -> None:
    import tkinter as tk
    from tkinter import messagebox

    root = tk.Tk()
    root.withdraw()
    messagebox.showerror(
        "LOL 一键喊话启动失败",
        "请把本脚本与 lol_quick_chat.py、quick_chat 文件夹放在同一目录。\n\n"
        f"错误信息：\n{error}\n\n"
        f"详细信息：\n{traceback.format_exc()}",
        parent=root,
    )
    root.destroy()


if __name__ == "__main__":
    try:
        from lol_quick_chat import main

        main()
    except Exception as error:
        show_startup_error(error)
