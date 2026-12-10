import ctypes
import os
import sys
from pathlib import Path
from PIL import ImageGrab
import tkinter as tk

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from quick_chat.app import QuickChatApp

output = ROOT / ".verification" / "ui-dark.png"
output.parent.mkdir(exist_ok=True)
os.environ["LOL_QUICK_CHAT_CONFIG"] = str(ROOT / ".verification" / "ui-config.json")
if sys.platform == "win32":
    ctypes.windll.user32.SetProcessDPIAware()
root = tk.Tk()
QuickChatApp(root, ROOT / ".verification" / "ui-config.json")

def capture():
    root.deiconify()
    root.lift()
    root.attributes("-topmost", True)
    root.update()
    x, y = root.winfo_rootx(), root.winfo_rooty()
    bounds = (x, y, x + root.winfo_width(), y + root.winfo_height())
    ImageGrab.grab(bounds).save(output)

    def find_canvas(widget):
        if isinstance(widget, tk.Canvas):
            return widget
        for child in widget.winfo_children():
            canvas = find_canvas(child)
            if canvas is not None:
                return canvas
        return None

    canvas = find_canvas(root)
    canvas.yview_moveto(0.25)
    root.update()
    middle_output = output.with_name("ui-dark-middle.png")
    ImageGrab.grab(bounds).save(middle_output)
    canvas.yview_moveto(1.0)
    root.update()
    bottom_output = output.with_name("ui-dark-bottom.png")
    ImageGrab.grab(bounds).save(bottom_output)
    print(output)
    print(middle_output)
    print(bottom_output)
    root.destroy()

root.after(1500, capture)
root.mainloop()
