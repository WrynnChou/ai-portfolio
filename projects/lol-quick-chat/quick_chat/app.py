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
        self.root.geometry("850x590")
        self.root.minsize(760, 540)
        try:
            config = load_config(self.config_path)
        except ConfigError as error:
            config = default_config()
            self.config_healthy = False
            messagebox.showerror("配置损坏", f"{error}\n请修复 JSON，或点击“重置默认配置”。")
        self.text_vars = []
        self.key_vars = []
        frame = ttk.Frame(root, padding=14)
        frame.pack(fill="both", expand=True)
        ttk.Label(frame, text="台词（可包含 /all）").grid(row=0, column=1, sticky="w")
        ttk.Label(frame, text="全局热键").grid(row=0, column=2, sticky="w")
        for index, entry in enumerate(config.entries):
            text_var = tk.StringVar(value=entry.text)
            key_var = tk.StringVar(value=entry.hotkey)
            self.text_vars.append(text_var)
            self.key_vars.append(key_var)
            ttk.Label(frame, text=str(index + 1)).grid(row=index + 1, column=0, padx=5, pady=4)
            ttk.Entry(frame, textvariable=text_var).grid(row=index + 1, column=1, sticky="ew", padx=5, pady=4)
            ttk.Entry(frame, width=22, textvariable=key_var).grid(row=index + 1, column=2, sticky="ew", padx=5, pady=4)
        frame.columnconfigure(1, weight=1)
        self.status = tk.StringVar(value="编辑后点击“保存并启用热键”")
        ttk.Label(frame, textvariable=self.status, foreground="#2458a6").grid(
            row=11, column=0, columnspan=3, sticky="w", pady=10
        )
        buttons = ttk.Frame(frame)
        buttons.grid(row=12, column=0, columnspan=3, sticky="ew")
        ttk.Button(buttons, text="保存并启用热键", command=self.enable).pack(side="left")
        ttk.Button(buttons, text="停用热键", command=self.disable).pack(side="left", padx=8)
        ttk.Button(buttons, text="重置默认配置", command=self.reset).pack(side="left")
        ttk.Label(
            frame,
            text="仅在聊天框关闭时触发；工具填入后不会自动发送。触发会覆盖系统剪贴板。",
            wraplength=790,
        ).grid(row=13, column=0, columnspan=3, sticky="w", pady=12)
        self.filler = ChatFiller(WindowsWindowGuard(test_notepad), WindowsClipboard(), WindowsKeyboard())
        self.root.protocol("WM_DELETE_WINDOW", self.close)
        self.root.after(100, self.poll_events)

    def read_config(self):
        return QuickChatConfig(
            tuple(ChatEntry(text.get(), key.get()) for text, key in zip(self.text_vars, self.key_vars))
        )

    def enable(self):
        if not self.config_healthy:
            self.status.set("配置损坏：请先修复文件或重置默认配置")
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
                self.status.set("部分热键失败：" + "；".join(f"第 {key} 行 {value}" for key, value in errors.items()))
            else:
                self.status.set("10 个热键已启用；切回游戏后使用")
        except (ConfigError, OSError, RuntimeError) as error:
            self.status.set(str(error))

    def disable(self):
        if self.service:
            self.service.stop()
            self.service = None
        self.events = queue.Queue()
        self.status.set("热键已停用")

    def reset(self):
        if not messagebox.askyesno("重置", "确定用 10 组默认台词和热键替换当前配置吗？"):
            return
        self.disable()
        config = save_config(self.config_path, default_config())
        self.config_healthy = True
        for entry, text_var, key_var in zip(config.entries, self.text_vars, self.key_vars):
            text_var.set(entry.text)
            key_var.set(entry.hotkey)
        self.status.set("已恢复默认配置")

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
            self.status.set(message)
        finally:
            self.root.after(100, self.poll_events)

    def close(self):
        if self.service:
            self.service.stop()
        self.root.destroy()
