"""应用集中管理颜色与 ttk 样式，业务逻辑不读取颜色值。"""

import tkinter as tk
from tkinter import ttk

PALETTE = {
    "bg": "#080d1c", "panel": "#111a30", "card": "#16213a",
    "border": "#30405f", "text": "#f2f5ff", "muted": "#94a3bd",
    "violet": "#8b5cf6", "cyan": "#22d3ee", "green": "#34d399",
    "amber": "#fbbf24", "input": "#0c1428",
}


def apply_theme(root: tk.Misc) -> ttk.Style:
    style = ttk.Style(root)
    if "clam" in style.theme_names():
        style.theme_use("clam")
    root.configure(bg=PALETTE["bg"])
    for name in ("App", "Panel", "Card"):
        color = PALETTE[name.lower()] if name != "App" else PALETTE["bg"]
        style.configure(f"{name}.TFrame", background=color)
    style.configure("App.TLabel", background=PALETTE["bg"], foreground=PALETTE["text"], font=("Microsoft YaHei UI", 10))
    style.configure("Title.TLabel", background=PALETTE["bg"], foreground=PALETTE["text"], font=("Microsoft YaHei UI", 24, "bold"))
    style.configure("Muted.TLabel", background=PALETTE["bg"], foreground=PALETTE["muted"], font=("Microsoft YaHei UI", 10))
    style.configure("Card.TLabel", background=PALETTE["card"], foreground=PALETTE["text"], font=("Microsoft YaHei UI", 10))
    style.configure("Number.TLabel", background=PALETTE["violet"], foreground="white", anchor="center", font=("Segoe UI", 10, "bold"))
    style.configure("Primary.TButton", background=PALETTE["violet"], foreground="white", borderwidth=0, padding=(18, 11), font=("Microsoft YaHei UI", 10, "bold"))
    style.map("Primary.TButton", background=[("active", "#9d74f8"), ("pressed", "#7542dc")])
    style.configure("Secondary.TButton", background=PALETTE["card"], foreground=PALETTE["text"], bordercolor=PALETTE["border"], padding=(16, 10))
    style.configure("Chat.TEntry", fieldbackground=PALETTE["input"], foreground=PALETTE["text"], insertcolor=PALETTE["cyan"], bordercolor=PALETTE["border"], padding=9)
    style.configure("Key.TEntry", fieldbackground=PALETTE["input"], foreground=PALETTE["cyan"], insertcolor=PALETTE["cyan"], bordercolor=PALETTE["border"], padding=9)
    return style
