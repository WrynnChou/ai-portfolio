# 独立 EXE 构建与启动验证

## 隔离构建环境

所有构建工具、缓存、构建产物和验证文件均位于工作区。PyInstaller 和截图所需 Pillow 只安装在 `.tools/build-venv`，未向全局 Python 安装；构建脚本将 `PYINSTALLER_CONFIG_DIR` 固定为 `.tools/pyinstaller-cache`。

```bash
python -m venv .tools/build-venv
.tools/build-venv/Scripts/python -m pip install "pyinstaller>=6,<7" "Pillow>=10,<13"
.tools/build-venv/Scripts/python -m pip show pyinstaller Pillow
```

实测依赖：PyInstaller **6.22.3**，pyinstaller-hooks-contrib **2026.11**，Pillow **12.3.0**，Python **3.12.14**，Windows 11。`.tools/build-venv/Scripts/pyinstaller.exe` 存在；EXE 烟测使用同一隔离环境的 Python，无需全局 Pillow。

## 构建

```bash
python packaging/build_windows.py
```

脚本使用 `--noconfirm --clean --onefile --windowed`，并将 dist/work/spec 分别写入 `build/dist`、`build/work`、`build/spec`。最终输出：

```text
Built: C:\Users\wrynn\Documents\Kimi\Workspaces\LOL\build\dist\LOLQuickChat.exe (10601400 bytes)
```

产物：

- 路径：`build/dist/LOLQuickChat.exe`
- 大小：**10,601,400 bytes**（大于 1 MB）
- SHA-256：`d90bfb89a68102813ef98fee4d110fe605829c6604484e60b8fd4f7726fd4275`

## EXE 启动、截图与退出

```bash
.tools/build-venv/Scripts/python packaging/smoke_exe.py build/dist/LOLQuickChat.exe .verification/exe-dark.png
```

修复后最终实测输出：

```text
Window: LOL 一键填词 · 只填入不发送 (PID 36688, launcher PID 34224)
Screenshot: C:\Users\wrynn\Documents\Kimi\Workspaces\LOL\.verification\exe-dark.png
Process exit code: 0
```

验证方法与证据：

- 子进程环境强制设置 `LOL_QUICK_CHAT_CONFIG=<workspace>/.verification/exe-config.json`，不使用真实用户配置。
- 启动后持续跟踪启动器及 onefile 后代的 PID 集合；使用 Win32 `EnumWindows` 枚举全部所属可见窗口，任何“启动失败”窗口优先于正常窗口并触发失败。
- 所有退出路径都会关闭全部所属窗口（包括启动错误窗口）；2 秒优雅退出等待后，对仍存活的每个所属 PID 调用 `TerminateProcess`，再进行 5 秒有界检查，任何存活 PID 都使烟测失败。
- 截图：`.verification/exe-dark.png`，**203,693 bytes**，**1464 × 1229**，读取前已检查文件大小。
- 已实际打开并与 Task 2 的 `.verification/ui-dark.png` 对照：深色背景、紫色按钮、台词/热键卡片、滚动条和底部操作区一致；界面明确显示“热键未启用”。
- 向该窗口发送 `WM_CLOSE`，10 秒有界等待内进程退出码为 **0**；随后分别按 PID **36688**、**34224** 检查均无进程，并确认没有残留 `LOLQuickChat.exe`。
- 未调用热键启用方法，未注入游戏输入。

## 测试与边界

```bash
python -m unittest discover -s tests -v
.tools/build-venv/Scripts/python .verification/test_task3.py -v
.tools/build-venv/Scripts/python .verification/test_smoke_exe.py -v
```

完整源码测试 **52 项通过**；既有 Task 3 辅助测试 **6 项通过**；审查修复专项测试 **4 项通过**，覆盖正常窗口在前时启动错误优先、正常/错误窗口均关闭、启动器和全部后代均被终止、存活进程导致失败。`.tools`、`build` 和测试配置不纳入提交。

## 安装包与隔离安装最终验证

Task 4 最终 **13 项安装回归测试通过**，覆盖隔离环境、错误与超时传播、进程树清理、快捷方式仅删除自有目标、外部同名快捷方式保护及配置保留。安装包已在工作区专用目录完成当前用户隔离安装，快捷方式目标和工作目录指向隔离安装目录；已安装 EXE 实际启动、截图并以 `WM_CLOSE` 正常退出，退出码为 0，进程检查无 `LOLQuickChat.exe` 残留。

最终安装包为 `LOLQuickChatSetup.exe`，大小 **12,339,804 bytes**，SHA-256 为 `b0ca303aae4743013819141efea8d725896185d1c5a97329e61a58f3419b1e21`。安装包未签名，可能触发 Windows 发布者未知或 SmartScreen 提示。

**真实 LOL 对局玩法、另一台完全无 Python 机器及完整卸载仍未验证。**
