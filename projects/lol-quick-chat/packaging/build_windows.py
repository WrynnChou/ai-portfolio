"""Build the standalone LOL Quick Chat executable with isolated PyInstaller."""

import os
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PYINSTALLER = ROOT / ".tools" / "build-venv" / "Scripts" / "pyinstaller.exe"
BUILD = ROOT / "build"


def main() -> int:
    if not PYINSTALLER.is_file():
        raise FileNotFoundError(
            f"Isolated PyInstaller not found: {PYINSTALLER}. "
            'Run: python -m venv .tools/build-venv && '
            '.tools/build-venv/Scripts/python -m pip install "pyinstaller>=6,<7"'
        )

    command = [
        str(PYINSTALLER),
        "--noconfirm",
        "--clean",
        "--onefile",
        "--windowed",
        "--name",
        "LOLQuickChat",
        "--distpath",
        str(BUILD / "dist"),
        "--workpath",
        str(BUILD / "work"),
        "--specpath",
        str(BUILD / "spec"),
        str(ROOT / "LOL一键喊话.pyw"),
    ]
    env = os.environ.copy()
    env["PYINSTALLER_CONFIG_DIR"] = str(ROOT / ".tools" / "pyinstaller-cache")
    subprocess.run(command, cwd=ROOT, check=True, env=env)
    exe = BUILD / "dist" / "LOLQuickChat.exe"
    if not exe.is_file():
        raise RuntimeError(f"PyInstaller completed without creating {exe}")
    print(f"Built: {exe} ({exe.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
