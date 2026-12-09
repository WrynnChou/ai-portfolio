import json
from dataclasses import dataclass
from pathlib import Path
from quick_chat.hotkeys import HotkeyError, normalize_hotkey

DEFAULT_TEXTS = (
    "稳住，我们能赢", "等我，马上到", "小心，对方不见了", "先撤退，别硬打", "一起打龙",
    "推塔，别追", "我没大招", "保护输出", "好配合", "抱歉，我的问题",
)
DEFAULT_KEYS = tuple(f"Ctrl+Alt+{key}" for key in (1, 2, 3, 4, 5, 6, 7, 8, 9, 0))


class ConfigError(ValueError):
    pass


@dataclass(frozen=True)
class ChatEntry:
    text: str
    hotkey: str


@dataclass(frozen=True)
class QuickChatConfig:
    entries: tuple[ChatEntry, ...]


def default_config() -> QuickChatConfig:
    return QuickChatConfig(tuple(ChatEntry(text, key) for text, key in zip(DEFAULT_TEXTS, DEFAULT_KEYS)))


def normalize_config(config: QuickChatConfig) -> QuickChatConfig:
    if len(config.entries) != 10:
        raise ConfigError("配置必须恰好包含 10 组台词")
    normalized = []
    seen = {}
    for index, entry in enumerate(config.entries, 1):
        if not isinstance(entry.text, str):
            raise ConfigError(f"第 {index} 行台词必须是文本")
        try:
            hotkey = normalize_hotkey(entry.hotkey)
        except HotkeyError as error:
            raise ConfigError(f"第 {index} 行：{error}") from error
        if hotkey in seen:
            raise ConfigError(f"第 {seen[hotkey]} 行与第 {index} 行热键重复：{hotkey}")
        seen[hotkey] = index
        normalized.append(ChatEntry(entry.text, hotkey))
    return QuickChatConfig(tuple(normalized))


def load_config(path: Path) -> QuickChatConfig:
    if not path.exists():
        return default_config()
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
        entries = tuple(ChatEntry(item["text"], item["hotkey"]) for item in raw["entries"])
    except (OSError, UnicodeError, json.JSONDecodeError, KeyError, TypeError) as error:
        raise ConfigError(f"无法读取配置：{error}") from error
    return normalize_config(QuickChatConfig(entries))


def save_config(path: Path, config: QuickChatConfig) -> QuickChatConfig:
    normalized = normalize_config(config)
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    data = {"entries": [{"text": entry.text, "hotkey": entry.hotkey} for entry in normalized.entries]}
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    temporary.replace(path)
    return normalized
