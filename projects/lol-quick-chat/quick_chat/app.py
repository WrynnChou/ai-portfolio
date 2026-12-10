import queue
import tkinter as tk
from pathlib import Path
from tkinter import messagebox, ttk

from quick_chat.config import (
    ChatEntry,
    ConfigError,
    QuickChatConfig,
    default_config,
    load_config,
    save_config,
)
from quick_chat.filler import ChatFiller
from quick_chat.theme import apply_theme
from quick_chat.windows import (
    WindowsClipboard,
    WindowsHotkeyService,
    WindowsKeyboard,
    WindowsWindowGuard,
)


class QuickChatApp:
    def __init__(self, root, config_path, test_notepad=False):
        self.root = root
        self.config_path = Path(config_path)
        self.test_notepad = test_notepad
        self.events = queue.Queue()
        self.service = None
        self.config_healthy = True
        self.root.title("LOL 一键填词 · 只填入不发送")
        self.root.geometry("960x780")
        self.root.minsize(860, 700)
        apply_theme(root)
        try:
            config = load_config(self.config_path)
        except ConfigError as error:
            config = default_config()
            self.config_healthy = False
            messagebox.showerror("配置损坏", f"{error}\n请修复 JSON，或点击“重置默认配置”。")
        self.text_vars = []
        self.key_vars = []
        self.status = tk.StringVar(value="编辑后点击“保存并启用热键”")
        self.enabled_status = tk.StringVar(value="热键未启用")

        outer = ttk.Frame(root, style="App.TFrame", padding=22)
        outer.pack(fill="both", expand=True)
        ttk.Label(outer, text="LOL 一键喊话", style="Title.TLabel").pack(anchor="w")
        ttk.Label(outer, text="只填入，不自动发送 · 10 组可编辑台词", style="Muted.TLabel").pack(anchor="w", pady=(4, 4))
        ttk.Label(outer, textvariable=self.enabled_status, style="Muted.TLabel").pack(anchor="w", pady=(0, 14))

        body = ttk.Frame(outer, style="App.TFrame")
        body.pack(fill="both", expand=True)
        canvas = tk.Canvas(body, bg="#080d1c", highlightthickness=0)
        scroll = ttk.Scrollbar(body, orient="vertical", command=canvas.yview)
        canvas.configure(yscrollcommand=scroll.set)
        scroll.pack(side="right", fill="y")
        canvas.pack(side="left", fill="both", expand=True)
        rows = ttk.Frame(canvas, style="App.TFrame")
        window_id = canvas.create_window((0, 0), window=rows, anchor="nw")
        rows.bind("<Configure>", lambda _event: canvas.configure(scrollregion=canvas.bbox("all")))
        canvas.bind("<Configure>", lambda event: canvas.itemconfigure(window_id, width=event.width))

        for index, entry in enumerate(config.entries):
            text_var = tk.StringVar(value=entry.text)
            key_var = tk.StringVar(value=entry.hotkey)
            self.text_vars.append(text_var)
            self.key_vars.append(key_var)
            card = ttk.Frame(rows, style="Card.TFrame", padding=10)
            card.pack(fill="x", pady=4)
            card.columnconfigure(1, weight=1)
            ttk.Label(card, text=f"{index + 1:02d}", style="Number.TLabel", width=4).grid(row=0, column=0, rowspan=2, padx=(0, 10))
            ttk.Entry(card, textvariable=text_var, style="Chat.TEntry").grid(row=0, column=1, sticky="ew", padx=(0, 10))
            ttk.Entry(card, textvariable=key_var, style="Key.TEntry", width=21).grid(row=0, column=2, sticky="ew")
            ttk.Label(card, text="台词，可包含 /all", style="Card.TLabel").grid(row=1, column=1, sticky="w", pady=(3, 0))
            ttk.Label(card, text="全局热键", style="Card.TLabel").grid(row=1, column=2, sticky="w", pady=(3, 0))

        buttons = ttk.Frame(outer, style="App.TFrame")
        buttons.pack(fill="x", pady=(14, 8))
        ttk.Button(buttons, text="保存并启用热键", style="Primary.TButton", command=self.enable).pack(side="left")
        ttk.Button(buttons, text="停用热键", style="Secondary.TButton", command=self.disable).pack(side="left", padx=8)
        ttk.Button(buttons, text="重置默认配置", style="Secondary.TButton", command=self.reset).pack(side="left")
        ttk.Label(outer, textvariable=self.status, style="Muted.TLabel", wraplength=850).pack(anchor="w")
        ttk.Label(outer, text="仅在聊天框关闭时触发；触发会覆盖系统剪贴板。", style="Muted.TLabel").pack(anchor="w", pady=(5, 0))
        self.filler = ChatFiller(WindowsWindowGuard(test_notepad), WindowsClipboard(), WindowsKeyboard())
        self.root.protocol("WM_DELETE_WINDOW", self.close)
        self.root.after(100, self.poll_events)

    def read_config(self):
        return QuickChatConfig(
            tuple(ChatEntry(text.get(), key.get()) for text, key in zip(self.text_vars, self.key_vars))
        )

    def _set_status(self, message: str, enabled: bool | None = None) -> None:
        self.status.set(message)
        if enabled is not None:
            self.enabled_status.set("热键已启用" if enabled else "热键已停用")

    def enable(self):
        if not self.config_healthy:
            self._set_status("配置损坏：请先修复文件或重置默认配置")
            return
        try:
            config = save_config(self.config_path, self.read_config())
            for entry, key_var in zip(config.entries, self.key_vars):
                key_var.set(entry.hotkey)
            self.disable()
            hotkeys = {index: entry.hotkey for index, entry in enumerate(config.entries, 1)}
            events = self.events
            self.service = WindowsHotkeyService(lambda entry_id: events.put((entry_id, hotkeys[entry_id])))
            try:
                errors = self.service.start(hotkeys)
            except (OSError, RuntimeError):
                try:
                    self.service.stop()
                except (OSError, RuntimeError):
                    pass
                finally:
                    self.service = None
                    self.events = queue.Queue()
                raise
            if errors:
                self._set_status("部分热键失败：" + "；".join(f"第 {key} 行 {value}" for key, value in errors.items()), enabled=None)
                self.enabled_status.set("部分热键已启用")
            else:
                self._set_status("10 个热键已启用；切回游戏后使用", enabled=True)
        except (ConfigError, OSError, RuntimeError) as error:
            self._set_status(str(error))

    def disable(self):
        if self.service:
            self.service.stop()
            self.service = None
        self.events = queue.Queue()
        self._set_status("热键已停用", enabled=False)

    def reset(self):
        if not messagebox.askyesno("重置", "确定用 10 组默认台词和热键替换当前配置吗？"):
            return
        self.disable()
        config = save_config(self.config_path, default_config())
        self.config_healthy = True
        for entry, text_var, key_var in zip(config.entries, self.text_vars, self.key_vars):
            text_var.set(entry.text)
            key_var.set(entry.hotkey)
        self._set_status("已恢复默认配置")

    def poll_events(self):
        events = self.events
        try:
            try:
                entry_id, _hotkey = events.get_nowait()
            except queue.Empty:
                return
            try:
                result = self.filler.fill(self.text_vars[entry_id - 1].get())
                message = result.message
            except Exception as error:
                message = f"填词失败：{error}"
            ignored = 0
            while True:
                try:
                    events.get_nowait()
                    ignored += 1
                except queue.Empty:
                    break
            if ignored:
                message += f"；已忽略连发 {ignored} 次"
            self._set_status(message)
        finally:
            self.root.after(100, self.poll_events)

    def close(self):
        if self.service:
            self.service.stop()
        self.root.destroy()
