param(
    [Parameter(Mandatory=$true)][string]$InstallDir,
    [string]$DesktopDirectory = [Environment]::GetFolderPath('Desktop'),
    [switch]$Remove
)
$ErrorActionPreference = 'Stop'
$shortcutPath = Join-Path $DesktopDirectory 'LOL一键喊话.lnk'
$exe = [IO.Path]::GetFullPath((Join-Path $InstallDir 'LOLQuickChat.exe'))
if ($Remove) {
    if (Test-Path -LiteralPath $shortcutPath) {
        try {
            $shell = New-Object -ComObject WScript.Shell
            $existing = $shell.CreateShortcut($shortcutPath)
            $target = [Environment]::ExpandEnvironmentVariables($existing.TargetPath.Trim().Trim('"'))
            $target = [IO.Path]::GetFullPath($target)
        } catch {
            # Unreadable or invalid shortcuts are not proven to be ours.
            Write-Output "SKIP: 无法确认快捷方式所有权，保留 $shortcutPath；$($_.Exception.Message)"
            exit 0
        }
        if ([string]::Equals($target, $exe, [StringComparison]::OrdinalIgnoreCase)) {
            # Deletion failures must propagate as a failed uninstall action.
            Remove-Item -LiteralPath $shortcutPath -Force
            Write-Output "REMOVED: $shortcutPath"
        } else {
            Write-Output "SKIP: 保留外部同名快捷方式；目标 $target 不属于 $exe"
        }
    }
    exit 0
}
if (-not (Test-Path -LiteralPath $exe)) { throw "缺少主程序：$exe" }
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $exe
$shortcut.WorkingDirectory = $InstallDir
$shortcut.Description = 'LOL 一键喊话：只填入，不自动发送'
$shortcut.IconLocation = "$exe,0"
$shortcut.Save()
Write-Output $shortcutPath
