[Setup]
AppId={{8E1F5A2D-3C4B-4F5E-9A7C-6D2B1E0F9A4C}
AppName=LOL一键喊话
AppVersion=1.1.0
DefaultDirName={localappdata}\Programs\LOLQuickChat
PrivilegesRequired=lowest
; Use ISCC /O<absolute-output-dir> to select the release destination safely.
OutputDir=.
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
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Install-Shortcuts.ps1"" -InstallDir ""{app}"" -Remove"; Flags: runhidden; RunOnceId: "RemoveDesktopShortcut"
