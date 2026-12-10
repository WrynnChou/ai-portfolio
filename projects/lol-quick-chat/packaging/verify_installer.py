"""Install the setup into isolated folders and verify shortcuts and app startup."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
VERIFICATION = ROOT / ".verification"
INSTALL_DIR = VERIFICATION / "install"
DESKTOP_DIR = VERIFICATION / "desktop"
SCREENSHOT = VERIFICATION / "installed-exe.png"
TEMP_DIR = ROOT / ".verification" / "temp"
SETUP_RELATIVE = Path("public") / "projects" / "lol-quick-chat" / "LOLQuickChatSetup.exe"


def default_setup() -> Path:
    """Resolve the assigned worktree from either checkout layout."""
    assigned = ROOT / "ai-portfolio" / ".worktrees" / "lol-quick-chat-installer" / SETUP_RELATIVE
    repository_project = ROOT.parent.parent / SETUP_RELATIVE if ROOT.parent.name == "projects" else None
    adjacent = ROOT / "LOLQuickChatSetup.exe"
    local_public = ROOT / SETUP_RELATIVE
    candidates = [candidate for candidate in (repository_project, assigned, adjacent, local_public) if candidate]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    if repository_project is not None:
        return repository_project
    if (ROOT / "ai-portfolio").is_dir():
        return assigned
    # A generic release copy can place the setup beside the project; verify()
    # reports a precise FileNotFoundError when none of the candidates exists.
    return adjacent


def use_verification_subdirectory(name: str) -> None:
    """Select a fresh evidence subdirectory without touching earlier runs."""
    global VERIFICATION, INSTALL_DIR, DESKTOP_DIR, SCREENSHOT
    if not name or name in {".", ".."} or Path(name).name != name:
        raise ValueError("Verification name must be one directory name")
    base = (ROOT / ".verification").resolve()
    selected = (base / name).resolve()
    if selected.parent != base:
        raise ValueError("Verification directory must be directly under .verification")
    VERIFICATION = selected
    INSTALL_DIR = VERIFICATION / "install"
    DESKTOP_DIR = VERIFICATION / "desktop"
    SCREENSHOT = VERIFICATION / "installed-exe.png"


def isolated_environment() -> dict[str, str]:
    """Keep app data, temporary files, and explicit config in the workspace."""
    env = os.environ.copy()
    appdata = VERIFICATION / "appdata"
    env["APPDATA"] = str(appdata / "Roaming")
    env["LOCALAPPDATA"] = str(appdata / "Local")
    env["USERPROFILE"] = str(VERIFICATION / "profile")
    env["LOL_QUICK_CHAT_CONFIG"] = str(VERIFICATION / "exe-config.json")
    env["TEMP"] = str(TEMP_DIR)
    env["TMP"] = str(TEMP_DIR)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    for key in ("APPDATA", "LOCALAPPDATA", "USERPROFILE"):
        Path(env[key]).mkdir(parents=True, exist_ok=True)
    return env


def terminate_command_tree(process: subprocess.Popen) -> str:
    """Kill only this command's tree and verify that all tracked PIDs exit."""
    if sys.platform != "win32":
        process.kill()
        process.wait(timeout=5)
        return "direct process killed"

    # Reuse Task 3's read-only snapshot and bounded termination helpers without
    # changing its interface. taskkill /T also catches descendants created
    # between the snapshot and termination, including onefile children.
    import smoke_exe

    owned = smoke_exe.process_tree_ids(process.pid, smoke_exe.snapshot_processes())
    result = subprocess.run(
        ["taskkill.exe", "/PID", str(process.pid), "/T", "/F"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        timeout=5,
        check=False,
    )
    remaining = smoke_exe.wait_for_owned_exit(owned, 2)
    for pid in sorted(remaining, reverse=True):
        try:
            smoke_exe.terminate_process(pid)
        except OSError:
            pass
    remaining = smoke_exe.wait_for_owned_exit(owned, 2)
    if remaining:
        raise RuntimeError(
            "Command processes remain after cleanup: "
            + ", ".join(map(str, sorted(remaining)))
        )
    return f"process tree cleaned; taskkill exit code {result.returncode}"


def output_text(value) -> str:
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    return value or ""


def run_logged(command, log_path: Path, env, timeout: int = 120) -> str:
    """Run a command, preserve all output, and fail on every nonzero exit."""
    command = [str(part) for part in command]
    printable = subprocess.list2cmdline(command)
    print(f"RUN: {printable}", flush=True)
    process = subprocess.Popen(
        command,
        cwd=ROOT,
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    try:
        output, _ = process.communicate(timeout=timeout)
    except subprocess.TimeoutExpired as error:
        try:
            cleanup = terminate_command_tree(process)
        except Exception as cleanup_error:
            cleanup = f"PROCESS TREE CLEANUP FAILED: {cleanup_error}"
        try:
            # A successful retry drains the inherited pipe and returns all output.
            output, _ = process.communicate(timeout=5)
        except subprocess.TimeoutExpired as drain_error:
            output = output_text(drain_error.stdout or error.stdout)
            if process.stdout is not None:
                process.stdout.close()
            if process.poll() is None:
                process.kill()
                try:
                    process.wait(timeout=1)
                except subprocess.TimeoutExpired:
                    cleanup += "; direct process still running after kill"
            cleanup += "; pipe drain timed out and was closed"
        output = output_text(output)
        log_path.write_text(
            f"COMMAND: {printable}\nEXIT CODE: {process.returncode}\n"
            f"{output}\nTIMEOUT\n{cleanup}\n",
            encoding="utf-8",
        )
        raise RuntimeError(
            f"Command timed out after {timeout}s; {cleanup}; see {log_path}"
        ) from error
    log_path.write_text(
        f"COMMAND: {printable}\nEXIT CODE: {process.returncode}\n{output}",
        encoding="utf-8",
    )
    if output:
        print(output, end="" if output.endswith("\n") else "\n")
    if process.returncode != 0:
        raise RuntimeError(
            f"Command exited with {process.returncode}; full output: {log_path}"
        )
    return output


def prepare_empty_directory(path: Path) -> None:
    """Avoid deleting prior evidence; a rerun requires manually emptied targets."""
    if path.exists() and any(path.iterdir()):
        raise RuntimeError(f"Verification directory must be empty: {path}")
    path.mkdir(parents=True, exist_ok=True)


def read_shortcut(shortcut_path: Path, env) -> dict:
    escaped_path = str(shortcut_path).replace("'", "''")
    script = (
        "$ErrorActionPreference='Stop'; "
        "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; "
        f"$s=(New-Object -ComObject WScript.Shell).CreateShortcut('{escaped_path}'); "
        "[PSCustomObject]@{TargetPath=$s.TargetPath;WorkingDirectory=$s.WorkingDirectory;"
        "Description=$s.Description;IconLocation=$s.IconLocation} | ConvertTo-Json -Compress"
    )
    output = run_logged(
        [
            "powershell.exe",
            "-NoLogo",
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-Command",
            script,
        ],
        VERIFICATION / "shortcut-read.log",
        env,
    )
    return json.loads(output.strip())


def assert_no_app_processes(env) -> None:
    output = run_logged(
        ["tasklist.exe", "/FI", "IMAGENAME eq LOLQuickChat.exe", "/FO", "CSV", "/NH"],
        VERIFICATION / "process-check.log",
        env,
    )
    for line in output.splitlines():
        if line.startswith('"LOLQuickChat.exe"'):
            raise RuntimeError(f"Residual LOLQuickChat.exe process: {line}")
    print("Process cleanup: PASS (no LOLQuickChat.exe process)")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def verify(setup: Path) -> dict:
    if sys.platform != "win32":
        raise RuntimeError("Installer verification requires Windows")
    setup = setup.resolve()
    if not setup.is_file():
        raise FileNotFoundError(f"Installer not found: {setup}")
    smoke_script = ROOT / "packaging" / "smoke_exe.py"
    if not smoke_script.is_file():
        raise FileNotFoundError(f"Task 3 smoke script not found: {smoke_script}")

    prepare_empty_directory(INSTALL_DIR)
    prepare_empty_directory(DESKTOP_DIR)
    env = isolated_environment()
    run_logged(
        [
            setup,
            "/VERYSILENT",
            "/SUPPRESSMSGBOXES",
            "/NORESTART",
            "/NOICONS",
            "/TASKS=",
            "/CURRENTUSER",
            f"/DIR={INSTALL_DIR}",
            f"/LOG={VERIFICATION / 'inno-install.log'}",
        ],
        VERIFICATION / "installer-command.log",
        env,
    )

    installed_exe = INSTALL_DIR / "LOLQuickChat.exe"
    shortcut_script = INSTALL_DIR / "Install-Shortcuts.ps1"
    for required in (installed_exe, shortcut_script, INSTALL_DIR / "使用说明.txt"):
        if not required.is_file():
            raise RuntimeError(f"Installed file missing: {required}")
    print(f"Isolated install: {INSTALL_DIR}")

    # /NOICONS and /TASKS= prevent installer-created icons. Create only the
    # explicitly isolated desktop shortcut through the installed PS1.
    run_logged(
        [
            "powershell.exe",
            "-NoLogo",
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            shortcut_script,
            "-InstallDir",
            INSTALL_DIR,
            "-DesktopDirectory",
            DESKTOP_DIR,
        ],
        VERIFICATION / "shortcut-create.log",
        env,
    )
    shortcut_path = DESKTOP_DIR / "LOL一键喊话.lnk"
    if not shortcut_path.is_file():
        raise RuntimeError(f"Isolated shortcut missing: {shortcut_path}")
    details = read_shortcut(shortcut_path, env)
    expected_target = os.path.normcase(str(installed_exe.resolve()))
    actual_target = os.path.normcase(str(Path(details["TargetPath"]).resolve()))
    if actual_target != expected_target:
        raise RuntimeError(
            f"Shortcut target mismatch: {details['TargetPath']} != {installed_exe}"
        )
    if os.path.normcase(details["WorkingDirectory"]) != os.path.normcase(str(INSTALL_DIR)):
        raise RuntimeError(f"Shortcut working directory mismatch: {details}")
    print(f"Shortcut: {shortcut_path}")
    print(f"Shortcut target: {details['TargetPath']}")

    isolated_python = ROOT / ".tools" / "build-venv" / "Scripts" / "python.exe"
    python = isolated_python if isolated_python.is_file() else Path(sys.executable)
    run_logged(
        [python, smoke_script, installed_exe, SCREENSHOT],
        VERIFICATION / "installed-smoke.log",
        env,
        timeout=90,
    )
    if not SCREENSHOT.is_file() or SCREENSHOT.stat().st_size == 0:
        raise RuntimeError(f"Installed EXE screenshot missing or empty: {SCREENSHOT}")
    assert_no_app_processes(env)

    result = {
        "status": "PASS",
        "setup": str(setup),
        "setup_bytes": setup.stat().st_size,
        "setup_sha256": sha256(setup),
        "install_dir": str(INSTALL_DIR),
        "shortcut": str(shortcut_path),
        "shortcut_target": details["TargetPath"],
        "shortcut_working_directory": details["WorkingDirectory"],
        "screenshot": str(SCREENSHOT),
        "screenshot_bytes": SCREENSHOT.stat().st_size,
        "process_cleanup": "PASS: no LOLQuickChat.exe process",
    }
    (VERIFICATION / "installer-results.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return result


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--setup", type=Path, default=None, help="Setup EXE to verify")
    parser.add_argument(
        "--verification-name",
        help="Fresh subdirectory directly under .verification for isolated evidence",
    )
    args = parser.parse_args(argv)
    try:
        if args.verification_name:
            use_verification_subdirectory(args.verification_name)
        result = verify(args.setup or default_setup())
    except Exception as error:
        print(f"VERIFY FAILED: {error}", file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False, indent=2))
    print("INSTALLER VERIFY PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
