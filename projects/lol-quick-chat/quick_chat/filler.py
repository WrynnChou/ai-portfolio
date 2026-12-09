import time
from dataclasses import dataclass


class ClipboardBusy(RuntimeError):
    pass


@dataclass(frozen=True)
class FillResult:
    ok: bool
    message: str


class ChatFiller:
    def __init__(self, window, clipboard, keyboard, sleeper=time.sleep):
        self.window = window
        self.clipboard = clipboard
        self.keyboard = keyboard
        self.sleeper = sleeper

    def fill(self, text: str) -> FillResult:
        normalized = " ".join(text.splitlines()).strip()
        if not normalized:
            return FillResult(False, "该热键对应台词为空")
        if not self.window.is_game_foreground():
            return FillResult(False, "未执行：请先切换到英雄联盟游戏窗口")
        for attempt in range(3):
            try:
                self.clipboard.set_text(normalized)
                break
            except ClipboardBusy:
                if attempt == 2:
                    return FillResult(False, "剪贴板被占用，未按任何键；请稍后重试")
                self.sleeper(0.1)
        self.keyboard.tap_enter()
        self.sleeper(0.18)
        self.keyboard.paste()
        return FillResult(True, "已填入，未发送；请检查后手动按 Enter")
