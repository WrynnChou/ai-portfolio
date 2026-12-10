# LOL 一键喊话独立安装包与界面升级 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有 LOL 一键喊话工具升级为深色紫蓝界面、免 Python 的独立 Windows 应用，并在 AI 项目集提供经过验证的一键安装包下载。

**Architecture:** 源工具仍以 `C:\Users\wrynn\Documents\Kimi\Workspaces\LOL` 为源文件工作区；新增配置路径模块、主题模块、打包脚本和 Inno Setup 配置。独立 EXE 使用 PyInstaller，安装包仅做当前用户安装，AI 项目集通过可选 `installUrl` 字段渲染下载按钮。发布后只接受远端文件和线上页面验证结果。

**Tech Stack:** Python 3、Tkinter/ttk、ctypes/Win32 API、unittest、PyInstaller 6、Inno Setup 7.1.1、PowerShell、React、TypeScript、Vite。

## Global Constraints

- 工具恰好保留 10 组可编辑台词，JSON 格式不变。
- 工具只填入、不自动发送；保留前台窗口校验、连发抑制、损坏配置保护和热键注销。
- 打包模式配置为 `%APPDATA%\LOLQuickChat\config.json`；测试必须支持 `LOL_QUICK_CHAT_CONFIG` 重定向。
- 独立 EXE 无需 Python；安装默认到 `%LOCALAPPDATA%\Programs\LOLQuickChat`，不要求管理员权限。
- 卸载不删除用户台词配置，不伪造数字签名，不提供绕过 SmartScreen 的指导。
- 网页按钮必须写明“Windows · 无需 Python · 下载后运行安装包”。
- 真实 LOL 对局未验证，项目状态保持“进行中”。
- 所有新文件与构建产物放在 `C:\Users\wrynn\Documents\Kimi\Workspaces\LOL` 内；不得强推、reset --hard 或覆盖无关改动。

---

### Task 1: 打包模式配置路径

**Files:**
- Create: `quick_chat/runtime_paths.py`
- Modify: `lol_quick_chat.py`
- Test: `tests/test_runtime_paths.py`
- Test: `tests/test_app.py:340-352`

**Interfaces:**
- Produces: `resolve_config_path(source_file: Path) -> Path`。
- Consumes: 现有 `QuickChatApp(root, config_path, test_notepad)` 签名不变。

- [ ] **Step 1: 写失败测试**

创建 `tests/test_runtime_paths.py`：

```python
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from quick_chat.runtime_paths import resolve_config_path


class RuntimePathTests(unittest.TestCase):
    def test_source_mode_keeps_config_beside_entrypoint(self):
        source = Path(r"C:\Tools\LOL\lol_quick_chat.py")
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(resolve_config_path(source), source.with_name("lol_quick_chat_config.json"))

    def test_environment_override_wins_in_both_modes(self):
        override = Path(r"C:\Sandbox\custom.json")
        with patch.dict(os.environ, {"LOL_QUICK_CHAT_CONFIG": str(override)}, clear=True):
            self.assertEqual(resolve_config_path(Path("entry.py")), override)

    def test_frozen_mode_uses_per_user_appdata(self):
        with (
            patch.object(sys, "frozen", True, create=True),
            patch.dict(os.environ, {"APPDATA": r"C:\Users\Friend\AppData\Roaming"}, clear=True),
        ):
            actual = resolve_config_path(Path(r"C:\Temp\_MEI\lol_quick_chat.py"))
        self.assertEqual(actual, Path(r"C:\Users\Friend\AppData\Roaming\LOLQuickChat\config.json"))

    def test_frozen_mode_requires_appdata(self):
        with patch.object(sys, "frozen", True, create=True), patch.dict(os.environ, {}, clear=True):
            with self.assertRaisesRegex(RuntimeError, "APPDATA"):
                resolve_config_path(Path("entry.py"))


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: 确认测试先失败**

Run: `python -m unittest tests.test_runtime_paths -v`  
Expected: FAIL，错误包含 `No module named 'quick_chat.runtime_paths'`。

- [ ] **Step 3: 实现最小路径解析**

创建 `quick_chat/runtime_paths.py`：

```python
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
```

把 `lol_quick_chat.py` 的构造调用改为：

```python
from quick_chat.runtime_paths import resolve_config_path

# 保留 argparse、Tk 创建和 mainloop 的现有代码。
QuickChatApp(root, resolve_config_path(Path(__file__)), args.test_notepad)
```

`tests/test_app.py` 的源码模式期望保持为 `Path(lol_quick_chat.__file__).with_name("lol_quick_chat_config.json")`；若路径表示不同，比较双方 `.resolve()` 后的结果。

- [ ] **Step 4: 运行全量测试**

Run: `python -m unittest discover -s tests`  
Expected: 50 tests，全部 OK；不得出现真实窗口或热键注册。

- [ ] **Step 5: 同步发布副本并提交**

源目录不是 Git 仓库，因此从 `C:\Users\wrynn\Documents\Kimi\Workspaces\LOL` 执行：

```bash
mkdir -p ai-portfolio/projects/lol-quick-chat/quick_chat ai-portfolio/projects/lol-quick-chat/tests
cp quick_chat/runtime_paths.py ai-portfolio/projects/lol-quick-chat/quick_chat/runtime_paths.py
cp lol_quick_chat.py ai-portfolio/projects/lol-quick-chat/lol_quick_chat.py
cp tests/test_runtime_paths.py tests/test_app.py ai-portfolio/projects/lol-quick-chat/tests/
git -C ai-portfolio add projects/lol-quick-chat/quick_chat/runtime_paths.py projects/lol-quick-chat/lol_quick_chat.py projects/lol-quick-chat/tests/test_runtime_paths.py projects/lol-quick-chat/tests/test_app.py
git -C ai-portfolio commit -m "feat: 为独立 EXE 增加持久化配置路径"
```

---

### Task 2: 深色紫蓝界面与状态呈现

**Files:**
- Create: `quick_chat/theme.py`
- Create: `packaging/render_ui.py`
- Modify: `quick_chat/app.py`
- Modify: `tests/test_app.py`

**Interfaces:**
- Produces: `apply_theme(root) -> ttk.Style`、`PALETTE: dict[str, str]`。
- Produces: `QuickChatApp._set_status(message: str, enabled: bool | None = None) -> None`。
- Consumes: Task 1 的配置路径；现有 `read_config/enable/disable/reset/poll_events/close` 行为不变。

- [ ] **Step 1: 添加失败的状态测试**

在 `tests/test_app.py` 的 `QuickChatAppTests` 中加入：

```python
def test_status_text_and_header_state_stay_in_sync(self):
    with tempfile.TemporaryDirectory() as directory:
        app = self.build_app(Path(directory) / "config.json")
        app._set_status("10 个热键已启用", enabled=True)
        self.assertEqual(app.status.get(), "10 个热键已启用")
        self.assertEqual(app.enabled_status.get(), "热键已启用")
        app._set_status("热键已停用", enabled=False)
        self.assertEqual(app.enabled_status.get(), "热键已停用")
```

在 `build_app` 的 patch 列表中补充 `patch.object(app_module, "apply_theme", lambda root: None)`、`patch.object(app_module.tk, "Canvas", FakeWidget)` 和 `patch.object(app_module.ttk, "Scrollbar", FakeWidget)`。FakeWidget 除 `pack/grid/columnconfigure` 外，增加空操作的 `configure/bind/create_window/itemconfigure/yview/set`，`bbox` 固定返回 `(0, 0, 100, 100)`；`create_window` 固定返回 `1`。

- [ ] **Step 2: 确认测试先失败**

Run: `python -m unittest tests.test_app.QuickChatAppTests.test_status_text_and_header_state_stay_in_sync -v`  
Expected: FAIL，包含 `_set_status` 或 `enabled_status` 不存在。

- [ ] **Step 3: 实现主题**

创建 `quick_chat/theme.py`：

```python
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
```

- [ ] **Step 4: 替换界面构造，保留业务方法**

`quick_chat/app.py` 增加 `from quick_chat.theme import apply_theme`。构造器使用 `960x780`、最小 `860x700`，先 `apply_theme(root)`，再建立以下变量和区域：

```python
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
    ttk.Entry(card, textvariable=key_var, style="Key.TEntry", width=21).grid(row=0, column=2, rowspan=2, sticky="ns")
    ttk.Label(card, text="台词，可包含 /all", style="Card.TLabel").grid(row=1, column=1, sticky="w", pady=(3, 0))

buttons = ttk.Frame(outer, style="App.TFrame")
buttons.pack(fill="x", pady=(14, 8))
ttk.Button(buttons, text="保存并启用热键", style="Primary.TButton", command=self.enable).pack(side="left")
ttk.Button(buttons, text="停用热键", style="Secondary.TButton", command=self.disable).pack(side="left", padx=8)
ttk.Button(buttons, text="重置默认配置", style="Secondary.TButton", command=self.reset).pack(side="left")
ttk.Label(outer, textvariable=self.status, style="Muted.TLabel", wraplength=850).pack(anchor="w")
ttk.Label(outer, text="仅在聊天框关闭时触发；触发会覆盖系统剪贴板。", style="Muted.TLabel").pack(anchor="w", pady=(5, 0))
```

新增方法，并将业务方法里的 `self.status.set(...)` 全部替换为 `_set_status(...)`：

```python
def _set_status(self, message: str, enabled: bool | None = None) -> None:
    self.status.set(message)
    if enabled is not None:
        self.enabled_status.set("热键已启用" if enabled else "热键已停用")
```

成功启用时调用 `_set_status("10 个热键已启用；切回游戏后使用", enabled=True)`；`disable` 使用 `enabled=False`。部分热键失败时先 `_set_status("部分热键失败：...", enabled=None)`，再执行 `self.enabled_status.set("部分热键已启用")`，既保留逐行错误，也不误报全部启用或全部停用。

- [ ] **Step 5: 运行逻辑测试并真实渲染**

Run: `python -m unittest discover -s tests`  
Expected: 51 tests，全部 OK。

创建 `packaging/render_ui.py`，使用隔离配置并在 1.5 秒后截图：

```python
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
root = tk.Tk()
QuickChatApp(root, ROOT / ".verification" / "ui-config.json")

def capture():
    root.update_idletasks()
    x, y = root.winfo_rootx(), root.winfo_rooty()
    ImageGrab.grab((x, y, x + root.winfo_width(), y + root.winfo_height())).save(output)
    print(output)
    root.destroy()

root.after(1500, capture)
root.mainloop()
```

Run: `python packaging/render_ui.py`  
Expected: 生成 `.verification/ui-dark.png`；读取截图确认 10 组卡片、三个操作按钮、状态与警示均可见，无文本裁切。

- [ ] **Step 6: 同步发布副本并提交**

从工作区根目录执行：

```bash
mkdir -p ai-portfolio/projects/lol-quick-chat/packaging
cp quick_chat/theme.py quick_chat/app.py ai-portfolio/projects/lol-quick-chat/quick_chat/
cp packaging/render_ui.py ai-portfolio/projects/lol-quick-chat/packaging/render_ui.py
cp tests/test_app.py ai-portfolio/projects/lol-quick-chat/tests/test_app.py
git -C ai-portfolio add projects/lol-quick-chat/quick_chat/theme.py projects/lol-quick-chat/quick_chat/app.py projects/lol-quick-chat/packaging/render_ui.py projects/lol-quick-chat/tests/test_app.py
git -C ai-portfolio commit -m "feat: 升级 LOL 工具为深色紫蓝卡片界面"
```

---

### Task 3: 构建免 Python 独立 EXE

**Files:**
- Create: `packaging/build_windows.py`
- Create: `packaging/smoke_exe.py`
- Create: `.verification/README.md`
- Modify: `README.md`

**Interfaces:**
- Produces: `build/dist/LOLQuickChat.exe`。
- Produces: `python packaging/smoke_exe.py <exe-path> <screenshot-path>`。
- Consumes: Task 1 的冻结配置路径和 Task 2 的界面。

- [ ] **Step 1: 准备隔离构建工具**

Run:

```bash
python -m venv .tools/build-venv
.tools/build-venv/Scripts/python -m pip install "pyinstaller>=6,<7"
```

Expected: 命令成功；`.tools/build-venv/Scripts/pyinstaller.exe` 存在。不得向全局 Python 安装 PyInstaller。

- [ ] **Step 2: 编写可复现构建脚本**

`packaging/build_windows.py` 必须执行以下等价参数，并在任何命令非零时退出：

```python
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PYINSTALLER = ROOT / ".tools" / "build-venv" / "Scripts" / "pyinstaller.exe"
BUILD = ROOT / "build"
command = [
    str(PYINSTALLER), "--noconfirm", "--clean", "--onefile", "--windowed",
    "--name", "LOLQuickChat", "--distpath", str(BUILD / "dist"),
    "--workpath", str(BUILD / "work"), "--specpath", str(BUILD / "spec"),
    str(ROOT / "LOL一键喊话.pyw"),
]
subprocess.run(command, cwd=ROOT, check=True)
exe = BUILD / "dist" / "LOLQuickChat.exe"
print(f"Built: {exe} ({exe.stat().st_size} bytes)")
```

- [ ] **Step 3: 构建并验证独立启动**

Run: `python packaging/build_windows.py`  
Expected: 生成 `build/dist/LOLQuickChat.exe`，大小大于 1 MB。

`packaging/smoke_exe.py` 使用 `subprocess.Popen` 启动传入 EXE，环境变量设置 `LOL_QUICK_CHAT_CONFIG=<workspace>/.verification/exe-config.json`；通过 Win32 `EnumWindows` 查找当前 PID 且标题包含“LOL 一键喊话”的窗口，截图后发送 `WM_CLOSE`，等待 10 秒。找不到窗口、进程提前退出或无法关闭时返回非零；不得调用热键启用方法。

Run: `python packaging/smoke_exe.py build/dist/LOLQuickChat.exe .verification/exe-dark.png`  
Expected: 输出窗口标题和截图绝对路径，进程退出码为 0。读取截图确认与 Task 2 界面一致。

- [ ] **Step 4: 更新说明并提交**

README 增加：

```markdown
## 朋友安装

下载并运行 `LOLQuickChatSetup.exe`，无需安装 Python。安装包未购买数字签名，Windows 可能显示发布者未知或 SmartScreen 提示。

打包版台词配置位于 `%APPDATA%\LOLQuickChat\config.json`，卸载不会主动删除该配置。
```

同步构建脚本、说明和验证记录，不提交 `.tools`、`build` 或测试配置；从工作区根目录执行：

```bash
cp packaging/build_windows.py packaging/smoke_exe.py ai-portfolio/projects/lol-quick-chat/packaging/
cp README.md ai-portfolio/projects/lol-quick-chat/README.md
cp .verification/README.md ai-portfolio/projects/lol-quick-chat/packaging/VERIFICATION.md
git -C ai-portfolio add projects/lol-quick-chat/packaging/build_windows.py projects/lol-quick-chat/packaging/smoke_exe.py projects/lol-quick-chat/packaging/VERIFICATION.md projects/lol-quick-chat/README.md
git -C ai-portfolio commit -m "build: 增加免 Python 独立 EXE 构建与启动验证"
```

---

### Task 4: 标准安装包与隔离安装验证

**Files:**
- Create: `packaging/Install-Shortcuts.ps1`
- Create: `packaging/WindowsInstaller.iss`
- Create: `packaging/verify_installer.py`
- Modify: `使用说明.txt`

**Interfaces:**
- Produces: `ai-portfolio/public/projects/lol-quick-chat/LOLQuickChatSetup.exe`。
- Consumes: `build/dist/LOLQuickChat.exe`。
- Shortcut script: `Install-Shortcuts.ps1 -InstallDir <dir> [-DesktopDirectory <dir>] [-Remove]`。

- [ ] **Step 1: 编写可测试的快捷方式脚本**

`Install-Shortcuts.ps1` 必须包含：

```powershell
param(
    [Parameter(Mandatory=$true)][string]$InstallDir,
    [string]$DesktopDirectory = [Environment]::GetFolderPath('Desktop'),
    [switch]$Remove
)
$ErrorActionPreference = 'Stop'
$shortcutPath = Join-Path $DesktopDirectory 'LOL一键喊话.lnk'
if ($Remove) {
    if (Test-Path -LiteralPath $shortcutPath) { Remove-Item -LiteralPath $shortcutPath -Force }
    exit 0
}
$exe = Join-Path $InstallDir 'LOLQuickChat.exe'
if (-not (Test-Path -LiteralPath $exe)) { throw "缺少主程序：$exe" }
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $exe
$shortcut.WorkingDirectory = $InstallDir
$shortcut.Description = 'LOL 一键喊话：只填入，不自动发送'
$shortcut.IconLocation = "$exe,0"
$shortcut.Save()
Write-Output $shortcutPath
```

- [ ] **Step 2: 获取 Inno Setup 到工作区工具目录**

从 Inno Setup 官方下载页指向的 GitHub 正式发行地址下载 7.1.1 x64，并按显式目录做当前用户安装：

```powershell
$tools = 'C:\Users\wrynn\Documents\Kimi\Workspaces\LOL\.tools'
New-Item -ItemType Directory -Path $tools -Force | Out-Null
Invoke-WebRequest -Uri 'https://github.com/jrsoftware/issrc/releases/download/is-7_1_1/innosetup-7.1.1-x64.exe' -OutFile "$tools\isetup.exe"
& "$tools\isetup.exe" /VERYSILENT /CURRENTUSER /NORESTART /SUPPRESSMSGBOXES /SP- /DIR="$tools\InnoSetup7"
```

Expected: `.tools/InnoSetup7/ISCC.exe` 存在；失败则停止，不换用来源不明的下载地址。

- [ ] **Step 3: 编写 Inno Setup 配置**

`WindowsInstaller.iss` 使用：

```iss
[Setup]
AppId={{8E1F5A2D-3C4B-4F5E-9A7C-6D2B1E0F9A4C}
AppName=LOL一键喊话
AppVersion=1.1.0
DefaultDirName={localappdata}\Programs\LOLQuickChat
PrivilegesRequired=lowest
OutputDir=..\ai-portfolio\public\projects\lol-quick-chat
OutputBaseFilename=LOLQuickChatSetup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\LOLQuickChat.exe

[Tasks]
Name: "desktopicon"; Description: "创建桌面快捷方式"; GroupDescription: "附加任务"

[Files]
Source: "..\build\dist\LOLQuickChat.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\使用说明.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "Install-Shortcuts.ps1"; DestDir: "{app}"; Flags: ignoreversion

[Run]
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Install-Shortcuts.ps1"" -InstallDir ""{app}"""; Flags: runhidden; Tasks: desktopicon
Filename: "{app}\LOLQuickChat.exe"; Description: "启动 LOL 一键喊话"; Flags: nowait postinstall skipifsilent unchecked

[UninstallRun]
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Install-Shortcuts.ps1"" -InstallDir ""{app}"" -Remove"; Flags: runhidden
```

编译 Run: `& .tools/InnoSetup7/ISCC.exe packaging/WindowsInstaller.iss`  
Expected: `LOLQuickChatSetup.exe` 生成且编译日志无错误。

- [ ] **Step 4: 隔离安装并验证快捷方式**

`verify_installer.py` 创建 `.verification/install` 与 `.verification/desktop`，运行：

```python
subprocess.run([
    str(setup), "/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/NOICONS",
    f"/DIR={install_dir}",
], check=True)
```

随后以安装的 `Install-Shortcuts.ps1` 显式传入 `-DesktopDirectory .verification/desktop`，用 `WScript.Shell` 读取快捷方式并断言 `TargetPath == .verification/install/LOLQuickChat.exe`。最后调用 Task 3 的 `smoke_exe.py` 检查已安装 EXE。不得写入真实桌面或真实 `%APPDATA%` 配置。

Run: `python packaging/verify_installer.py`  
Expected: 输出安装目录、快捷方式目标、EXE 启动 PASS；所有测试产物均在工作区。

- [ ] **Step 5: 更新使用说明并提交**

`使用说明.txt` 增加安装、配置位置、卸载保留配置和未签名提醒。从工作区根目录同步并提交：

```bash
cp packaging/Install-Shortcuts.ps1 packaging/WindowsInstaller.iss packaging/verify_installer.py ai-portfolio/projects/lol-quick-chat/packaging/
cp 使用说明.txt ai-portfolio/projects/lol-quick-chat/使用说明.txt
git -C ai-portfolio add projects/lol-quick-chat/packaging/Install-Shortcuts.ps1 projects/lol-quick-chat/packaging/WindowsInstaller.iss projects/lol-quick-chat/packaging/verify_installer.py projects/lol-quick-chat/使用说明.txt
git -C ai-portfolio commit -m "feat: 增加当前用户安装包和隔离安装验证"
```

---

### Task 5: AI 项目集一键安装按钮

**Files:**
- Modify: `ai-portfolio/src/data/projects.ts:1-34`
- Modify: `ai-portfolio/src/sections/Projects.tsx:1,81-102`

**Interfaces:**
- Produces: `Project.installUrl?: string`。
- Consumes: `public/projects/lol-quick-chat/LOLQuickChatSetup.exe`，相对 URL 为 `projects/lol-quick-chat/LOLQuickChatSetup.exe`。

- [ ] **Step 1: 增加卡片字段**

接口加入：

```ts
installUrl?: string
```

`lol-quick-chat` 条目加入：

```ts
installUrl: 'projects/lol-quick-chat/LOLQuickChatSetup.exe',
```

- [ ] **Step 2: 渲染安装入口**

导入改为：

```ts
import { ExternalLink, Check, Plus, FolderGit2, Download } from 'lucide-react'
```

在 `demoUrl` 按钮之前插入：

```tsx
{project.installUrl && (
  <div className="mr-auto">
    <a
      href={project.installUrl}
      download
      className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-transform hover:scale-[1.03] active:scale-100"
    >
      <Download className="h-4 w-4" />
      一键安装
    </a>
    <p className="mt-2 text-xs text-slate-400">Windows · 无需 Python · 下载后运行安装包</p>
  </div>
)}
```

- [ ] **Step 3: 构建和本地下载验证**

Run: `npm ci && npm run build`（工作目录为 `ai-portfolio`）  
Expected: TypeScript 与 Vite 构建成功。`npm audit` 警告不自动修复，避免无关升级。

把 `dist/assets`、`dist/images`、`dist/projects`、`dist/index.html` 复制到临时 `dist/ai-portfolio/`，测试 HTML 注入门禁解锁，再用现有 `.superpowers/verify_portfolio.py` 检查渲染。扩展断言：

```python
for required in ("一键安装", "无需 Python", "下载后运行安装包"):
    assert required in dom.stdout
with urlopen(url + "projects/lol-quick-chat/LOLQuickChatSetup.exe", timeout=20) as response:
    assert response.status == 200
    downloaded = int(response.headers["Content-Length"])
assert downloaded == (workspace / "ai-portfolio/public/projects/lol-quick-chat/LOLQuickChatSetup.exe").stat().st_size
```

读取截图确认按钮、说明和“项目文档与文件”不重叠。临时验证服务器必须关闭。

- [ ] **Step 4: 提交**

```bash
git add src/data/projects.ts src/sections/Projects.tsx
git commit -m "feat: 为 LOL 工具卡片增加一键安装入口"
```

---

### Task 6: 同步源码、发布与线上验收

**Files:**
- Synchronize: 根目录 `quick_chat/`、`tests/`、`packaging/`、入口脚本、README、使用说明到 `ai-portfolio/projects/lol-quick-chat/`
- Include: `ai-portfolio/public/projects/lol-quick-chat/LOLQuickChatSetup.exe`
- Include: 本计划对应的设计与计划文档

**Interfaces:**
- Consumes: Tasks 1–5 的全部已验证产物。
- Produces: 公开源码目录、线上安装按钮和可下载安装包。

- [ ] **Step 1: 同步发布副本并运行全量验证**

复制实际源文件，不包含 `lol_quick_chat_config.json`、`.tools`、`build`、`__pycache__`、旧私聊脚本或 `.superpowers` 资料。对发布副本运行：

```bash
python -m unittest discover -s tests
npm run build
```

Expected: 工具全部测试 OK，网页构建成功；SHA-256 核对线上待发布安装包与 Task 4 产物一致。

- [ ] **Step 2: 处理本地与远端历史差异**

现有本地仓库曾通过 MCP 发布，本地历史可能与远端不同。禁止 reset --hard、强推或自动 rebase。先读取远端 `src/data/projects.ts` 与 `src/sections/Projects.tsx`，确认没有新冲突；文本文件用 GitHub `push_files` 单次提交，安装包二进制通过普通 Git 推送。

若普通 Git 网络仍失败，在 `C:\Users\wrynn\Documents\Kimi\Workspaces\LOL\ai-portfolio-release` 新建干净克隆，只复制本次已验证文件，提交并执行一次：

```bash
git push origin main
```

只允许一次有间隔的网络重试；仍失败则明确报告“源码可能已发布，但安装包未发布”，不得宣称完成。

提交信息必须写明：源码来自当前 LOL 工作区、EXE/安装包无需 Python、测试数量、隔离安装结果、真实 LOL 对局未验证。

- [ ] **Step 3: 远端复查**

用 GitHub 文件接口复查：

- `src/data/projects.ts` 包含 `installUrl`。
- `src/sections/Projects.tsx` 包含 `Download` 和“一键安装”。
- `projects/lol-quick-chat/README.md` 包含免 Python 和未签名提示。
- `public/projects/lol-quick-chat/LOLQuickChatSetup.exe` 的文件大小等于本地安装包。

- [ ] **Step 4: 等待 Pages 部署并线上验收**

Run:

```bash
curl -s -o /dev/null -w "%{http_code}" "https://wrynnchou.github.io/ai-portfolio/projects/lol-quick-chat/LOLQuickChatSetup.exe"
```

Expected: 部署完成后为 200。用内置浏览器重新打开 `https://wrynnchou.github.io/ai-portfolio/`，确认“一键安装”“无需 Python”“进行中”可见，卡片链接指向预期安装包。下载响应 `Content-Length` 必须与本地安装包一致。

- [ ] **Step 5: 最终交付**

最终中文回复包含：

- AI 项目集和 GitHub 源码链接。
- 本地新版 `LOL一键喊话.pyw`、使用说明和线上安装包入口。
- 实际测试数量、EXE 启动、隔离安装和线上下载结果。
- 明确真实 LOL 对局仍未验证，未签名安装包可能触发 Windows 安全提示。
- 若任何发布或验证失败，逐项列出失败和已完成的 fallback，不以文件存在代替成功。
