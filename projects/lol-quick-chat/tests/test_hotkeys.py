import unittest
from quick_chat.hotkeys import HotkeyError, hotkey_to_win32, normalize_hotkey


class HotkeyTests(unittest.TestCase):
    def test_normalizes_default_hotkey(self):
        self.assertEqual(normalize_hotkey("ctrl+alt+1"), "Ctrl+Alt+1")

    def test_supports_letter_and_function_key(self):
        self.assertEqual(normalize_hotkey("shift+f9"), "Shift+F9")
        self.assertEqual(normalize_hotkey("win+a"), "Win+A")

    def test_rejects_missing_or_multiple_base_keys(self):
        for value in ("", "Ctrl", "Ctrl+A+B", "1"):
            with self.subTest(value=value), self.assertRaises(HotkeyError):
                normalize_hotkey(value)

    def test_converts_to_win32(self):
        self.assertEqual(hotkey_to_win32("Ctrl+Alt+1"), (ord("1"), 0x0002 | 0x0001))
        self.assertEqual(hotkey_to_win32("Shift+F9"), (0x78, 0x0004))

    def test_rejects_non_ascii_function_key_digits(self):
        for value in ("Ctrl+Alt+F²", "Ctrl+Alt+F１２", "Ctrl+Alt+F١"):
            with self.subTest(value=value), self.assertRaises(HotkeyError):
                normalize_hotkey(value)

    def test_rejects_function_keys_outside_f1_through_f24(self):
        for value in ("Ctrl+Alt+F0", "Ctrl+Alt+F00", "Ctrl+Alt+F25"):
            with self.subTest(value=value), self.assertRaises(HotkeyError):
                normalize_hotkey(value)

    def test_normalizes_function_key_leading_zeroes(self):
        self.assertEqual(normalize_hotkey("Ctrl+Alt+f01"), "Ctrl+Alt+F1")
        self.assertEqual(normalize_hotkey("Ctrl+Alt+F00024"), "Ctrl+Alt+F24")
        self.assertEqual(hotkey_to_win32("Ctrl+Alt+F01"), (0x70, 0x0002 | 0x0001))


if __name__ == "__main__":
    unittest.main()
