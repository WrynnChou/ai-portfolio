# LOL 一键喊话

一个 Windows 桌面填词工具：在英雄联盟对局内，用全局热键打开聊天框并填入预设台词，最终发送始终由用户手动按 Enter 确认。

## 功能

- 恰好 10 组可编辑台词，默认热键为 `Ctrl+Alt+1` 至 `Ctrl+Alt+0`。
- 支持修改热键、保存配置、停用和重新启用。
- 正常模式仅响应前台标题包含 `League of Legends` 的窗口。
- 填词流程为剪贴板写入、Enter、Ctrl+V，结尾不自动按 Enter。
- 快速连发时只处理第一条，忽略同批积压事件。
- 损坏配置不会被静默覆盖，退出或停用会注销热键。

## 启动

需要 Windows 和带 Tkinter 的 Python 3。无需第三方 Python 依赖。

直接双击 `LOL一键喊话.pyw`，并保持以下文件在同一目录：

- `lol_quick_chat.py`
- `LOL一键喊话.pyw`
- `quick_chat/` 文件夹

编辑台词后点击“保存并启用热键”。切回游戏，确保聊天框关闭且没有未发送草稿，再按对应热键。检查填入内容后自行按 Enter 发送。

触发会覆盖系统剪贴板。不要在聊天框已经打开时触发，因为用于打开聊天框的 Enter 可能发送原有草稿。

## 安全测试

```bash
python lol_quick_chat.py --test-notepad
```

此显式测试模式允许在记事本中验证热键与填词流程。

## 验证状态

- 46 项标准库 `unittest` 测试通过。
- 隔离 Windows 全局热键、真实输入、连发、停用、重启和剪贴板恢复测试通过。
- 尚未完成真实 LOL 对局验证，项目状态标记为“进行中”。

运行测试：

```bash
python -m unittest discover -s tests
```

## 技术

Python、Tkinter、ctypes、Win32 API、JSON、unittest。工具不读取或修改游戏进程、内存或游戏文件。
