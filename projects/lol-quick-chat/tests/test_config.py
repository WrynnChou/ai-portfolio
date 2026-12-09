import json
import tempfile
import unittest
from pathlib import Path
from quick_chat.config import ConfigError, default_config, load_config, save_config


class ConfigTests(unittest.TestCase):
    def test_defaults_have_ten_entries_and_hotkeys(self):
        config = default_config()
        self.assertEqual(len(config.entries), 10)
        self.assertEqual(config.entries[0].hotkey, "Ctrl+Alt+1")
        self.assertEqual(config.entries[-1].hotkey, "Ctrl+Alt+0")

    def test_chinese_round_trip(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            config = default_config()
            save_config(path, config)
            loaded = load_config(path)
            self.assertEqual(loaded, config)
            self.assertIn("稳住，我们能赢", path.read_text(encoding="utf-8"))

    def test_rejects_wrong_count_and_duplicate_hotkeys(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            path.write_text(json.dumps({"entries": []}), encoding="utf-8")
            with self.assertRaises(ConfigError):
                load_config(path)
            entries = [{"text": "测试", "hotkey": "Ctrl+Alt+1"} for _ in range(10)]
            path.write_text(json.dumps({"entries": entries}, ensure_ascii=False), encoding="utf-8")
            with self.assertRaises(ConfigError):
                load_config(path)

    def test_damaged_function_key_hotkeys_load_as_config_errors(self):
        for damaged_hotkey in ("Ctrl+Alt+F²", "Ctrl+Alt+F１２", "Ctrl+Alt+F0", "Ctrl+Alt+F25"):
            with self.subTest(hotkey=damaged_hotkey), tempfile.TemporaryDirectory() as directory:
                path = Path(directory) / "config.json"
                entries = [
                    {"text": entry.text, "hotkey": entry.hotkey}
                    for entry in default_config().entries
                ]
                entries[0]["hotkey"] = damaged_hotkey
                path.write_text(json.dumps({"entries": entries}, ensure_ascii=False), encoding="utf-8")
                with self.assertRaises(ConfigError) as caught:
                    load_config(path)
                self.assertIn("第 1 行", str(caught.exception))


if __name__ == "__main__":
    unittest.main()
