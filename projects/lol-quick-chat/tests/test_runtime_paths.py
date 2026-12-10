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
