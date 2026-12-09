MODIFIER_FLAGS = {"Ctrl": 0x0002, "Alt": 0x0001, "Shift": 0x0004, "Win": 0x0008}
MODIFIER_ORDER = ("Ctrl", "Alt", "Shift", "Win")
ALIASES = {"control": "Ctrl", "ctrl": "Ctrl", "alt": "Alt", "shift": "Shift", "win": "Win"}


class HotkeyError(ValueError):
    pass


def normalize_hotkey(value: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise HotkeyError("热键不能为空")
    parts = [part.strip() for part in value.split("+")]
    if any(not part for part in parts):
        raise HotkeyError("热键格式无效")
    modifiers = set()
    base_keys = []
    for part in parts:
        lower = part.lower()
        if lower in ALIASES:
            modifiers.add(ALIASES[lower])
        else:
            base_keys.append(part.upper() if len(part) == 1 else part.capitalize())
    if len(base_keys) != 1 or not modifiers:
        raise HotkeyError("热键必须包含至少一个修饰键和一个普通键")
    key = base_keys[0]
    if len(key) == 1 and key.isascii() and key.isalnum():
        normalized_key = key.upper()
    elif key.startswith("F") and key[1:].isascii() and key[1:].isdigit():
        number = int(key[1:])
        if not 1 <= number <= 24:
            raise HotkeyError(f"不支持的普通键：{key}")
        normalized_key = f"F{number}"
    else:
        raise HotkeyError(f"不支持的普通键：{key}")
    ordered = [name for name in MODIFIER_ORDER if name in modifiers]
    return "+".join(ordered + [normalized_key])


def hotkey_to_win32(value: str) -> tuple[int, int]:
    normalized = normalize_hotkey(value)
    parts = normalized.split("+")
    key = parts[-1]
    modifiers = 0
    for name in parts[:-1]:
        modifiers |= MODIFIER_FLAGS[name]
    if len(key) == 1:
        virtual_key = ord(key)
    else:
        virtual_key = 0x70 + int(key[1:]) - 1
    return virtual_key, modifiers
