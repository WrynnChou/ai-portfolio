"""区分源码、PyInstaller 和隔离测试的配置位置。"""

import os
import sys
from pathlib import Path


def resolve_config_path(source_file: Path) -> Path:
    override = os.environ.get("LOL_QUICK_CHAT_CONFIG")
    if override:
        return Path(override).expanduser().resolve()
    if getattr(sys, "frozen", False):
        appdata = os.environ.get("APPDATA")
        if not appdata:
            raise RuntimeError("无法确定 APPDATA，不能安全保存台词配置")
        return Path(appdata) / "LOLQuickChat" / "config.json"
    return Path(source_file).resolve().with_name("lol_quick_chat_config.json")
