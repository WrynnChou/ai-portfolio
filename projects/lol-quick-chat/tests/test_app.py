import importlib
import queue
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

try:
    app_module = importlib.import_module("quick_chat.app")
except ModuleNotFoundError:
    app_module = None

from quick_chat.config import default_config
from quick_chat.filler import FillResult


class FakeVar:
    def __init__(self, value=""):
        self.value = value
        self.owner = threading.get_ident()

    def get(self):
        if threading.get_ident() != self.owner:
            raise AssertionError("Tk variable accessed outside its owner thread")
        return self.value

    def set(self, value):
        if threading.get_ident() != self.owner:
            raise AssertionError("Tk variable accessed outside its owner thread")
        self.value = value


class FakeWidget:
    instances = []

    def __init__(self, *args, **kwargs):
        self.text = kwargs.get("text")
        self.grid_calls = []
        type(self).instances.append(self)

    def pack(self, *args, **kwargs):
        pass

    def grid(self, *args, **kwargs):
        self.grid_calls.append((args, kwargs))

    def columnconfigure(self, *args, **kwargs):
        pass

    def configure(self, *args, **kwargs):
        pass

    def bind(self, *args, **kwargs):
        pass

    def create_window(self, *args, **kwargs):
        return 1

    def itemconfigure(self, *args, **kwargs):
        pass

    def yview(self, *args, **kwargs):
        pass

    def set(self, *args, **kwargs):
        pass

    def bbox(self, *args, **kwargs):
        return (0, 0, 100, 100)


class FakeRoot:
    def __init__(self):
        self.title_value = None
        self.geometry_value = None
        self.minsize_value = None
        self.protocols = {}
        self.after_calls = []
        self.destroyed = False
        self.mainloop_calls = 0

    def title(self, value):
        self.title_value = value

    def geometry(self, value):
        self.geometry_value = value

    def minsize(self, *value):
        self.minsize_value = value

    def protocol(self, name, callback):
        self.protocols[name] = callback

    def after(self, delay, callback):
        self.after_calls.append((delay, callback))

    def destroy(self):
        self.destroyed = True

    def mainloop(self):
        self.mainloop_calls += 1


class FakeFiller:
    def __init__(self):
        self.calls = []

    def fill(self, text):
        self.calls.append((threading.get_ident(), text))
        return FillResult(True, f"已填入：{text}")


class FakeService:
    def __init__(self, callback=None, log=None, errors=None):
        self.callback = callback
        self.log = log if log is not None else []
        self.errors = errors or {}
        self.bindings = None
        self.stop_calls = 0

    def start(self, bindings):
        self.bindings = dict(bindings)
        return dict(self.errors)

    def stop(self):
        self.stop_calls += 1
        self.log.append("stop")


class QuickChatAppTests(unittest.TestCase):
    def setUp(self):
        if app_module is None:
            self.fail("quick_chat.app has not been created")

    def build_app(self, path, test_notepad=False):
        with (
            patch.object(app_module.tk, "StringVar", FakeVar),
            patch.object(app_module.ttk, "Frame", FakeWidget),
            patch.object(app_module.ttk, "Label", FakeWidget),
            patch.object(app_module.ttk, "Entry", FakeWidget),
            patch.object(app_module.ttk, "Button", FakeWidget),
            patch.object(app_module, "apply_theme", lambda root: None, create=True),
            patch.object(app_module.tk, "Canvas", FakeWidget),
            patch.object(app_module.ttk, "Scrollbar", FakeWidget),
            patch.object(app_module, "ChatFiller", lambda *args: FakeFiller()),
        ):
            return app_module.QuickChatApp(FakeRoot(), path, test_notepad)

    def test_missing_config_builds_ten_rows_without_creating_file(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            app = self.build_app(path)
            self.assertEqual((len(app.text_vars), len(app.key_vars)), (10, 10))
            self.assertFalse(path.exists())
            self.assertTrue(app.config_healthy)
            self.assertEqual(app.root.protocols["WM_DELETE_WINDOW"], app.close)

    def test_card_inputs_have_visible_chat_and_hotkey_labels(self):
        with tempfile.TemporaryDirectory() as directory:
            FakeWidget.instances.clear()
            self.build_app(Path(directory) / "config.json")
            chat_labels = [widget for widget in FakeWidget.instances if widget.text == "台词，可包含 /all"]
            hotkey_labels = [widget for widget in FakeWidget.instances if widget.text == "全局热键"]
            self.assertEqual(len(chat_labels), 10)
            self.assertEqual(len(hotkey_labels), 10)
            self.assertTrue(all(widget.grid_calls for widget in chat_labels + hotkey_labels))

    def test_status_text_and_header_state_stay_in_sync(self):
        with tempfile.TemporaryDirectory() as directory:
            app = self.build_app(Path(directory) / "config.json")
            app._set_status("10 个热键已启用", enabled=True)
            self.assertEqual(app.status.get(), "10 个热键已启用")
            self.assertEqual(app.enabled_status.get(), "热键已启用")
            app._set_status("热键已停用", enabled=False)
            self.assertEqual(app.enabled_status.get(), "热键已停用")

    def test_damaged_config_is_preserved_when_window_opens(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            path.write_bytes(b"{broken")
            with patch.object(app_module.messagebox, "showerror") as showerror:
                app = self.build_app(path)
            self.assertFalse(app.config_healthy)
            self.assertEqual(path.read_bytes(), b"{broken")
            showerror.assert_called_once()

    def test_enable_refuses_damaged_config_without_saving_or_starting(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            path.write_bytes(b"{broken")
            with patch.object(app_module.messagebox, "showerror"):
                app = self.build_app(path)
            with (
                patch.object(app_module, "save_config") as save,
                patch.object(app_module, "WindowsHotkeyService") as service,
            ):
                app.enable()
            save.assert_not_called()
            service.assert_not_called()
            self.assertEqual(path.read_bytes(), b"{broken")
            self.assertIn("配置损坏", app.status.get())

    def test_enable_saves_stops_old_service_and_queues_id_with_hotkey(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            app = self.build_app(path)
            old_service = FakeService()
            app.service = old_service
            app.text_vars[0].set("新台词")
            app.key_vars[0].set("ctrl+alt+1")
            new_service = FakeService()

            def make_service(callback):
                new_service.callback = callback
                return new_service

            with patch.object(app_module, "WindowsHotkeyService", side_effect=make_service):
                app.enable()
            self.assertEqual(old_service.stop_calls, 1)
            self.assertEqual(app.key_vars[0].get(), "Ctrl+Alt+1")
            self.assertIn("新台词", path.read_text(encoding="utf-8"))
            worker = threading.Thread(target=new_service.callback, args=(3,))
            worker.start()
            worker.join(1)
            self.assertFalse(worker.is_alive())
            self.assertEqual(app.events.get_nowait(), (3, "Ctrl+Alt+3"))

    def test_disable_invalidates_queued_events_and_late_callbacks(self):
        with tempfile.TemporaryDirectory() as directory:
            app = self.build_app(Path(directory) / "config.json")
            service = FakeService()

            def make_service(callback):
                service.callback = callback
                return service

            with patch.object(app_module, "WindowsHotkeyService", side_effect=make_service):
                app.enable()
            stale_events = app.events
            stale_callback = service.callback
            stale_events.put((1, "Ctrl+Alt+1"))
            app.disable()
            worker = threading.Thread(target=stale_callback, args=(1,))
            worker.start()
            worker.join(1)
            self.assertFalse(worker.is_alive())
            app.poll_events()
            self.assertEqual(app.filler.calls, [])
            self.assertTrue(app.events.empty())
            self.assertIsNot(app.events, stale_events)
            self.assertEqual(app.status.get(), "热键已停用")

    def test_reset_invalidates_queued_events_and_late_callbacks(self):
        with tempfile.TemporaryDirectory() as directory:
            app = self.build_app(Path(directory) / "config.json")
            service = FakeService()

            def make_service(callback):
                service.callback = callback
                return service

            with patch.object(app_module, "WindowsHotkeyService", side_effect=make_service):
                app.enable()
            stale_events = app.events
            stale_callback = service.callback
            stale_events.put((1, "Ctrl+Alt+1"))
            with patch.object(app_module.messagebox, "askyesno", return_value=True):
                app.reset()
            worker = threading.Thread(target=stale_callback, args=(1,))
            worker.start()
            worker.join(1)
            self.assertFalse(worker.is_alive())
            app.poll_events()
            self.assertEqual(app.filler.calls, [])
            self.assertTrue(app.events.empty())
            self.assertIsNot(app.events, stale_events)
            self.assertEqual(app.status.get(), "已恢复默认配置")

    def test_start_errors_stop_and_clear_new_service(self):
        for error in (OSError("操作系统启动失败"), RuntimeError("热键线程启动超时")):
            with self.subTest(error=error), tempfile.TemporaryDirectory() as directory:
                app = self.build_app(Path(directory) / "config.json")
                service = FakeService()

                def make_service(callback):
                    service.callback = callback
                    return service

                with (
                    patch.object(app_module, "WindowsHotkeyService", side_effect=make_service),
                    patch.object(service, "start", side_effect=error),
                ):
                    app.enable()
                self.assertEqual(service.stop_calls, 1)
                self.assertIsNone(app.service)
                self.assertEqual(app.status.get(), str(error))

    def test_enable_reports_partial_hotkey_registration_errors(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            app = self.build_app(path)
            service = FakeService(errors={2: "占用"})
            with patch.object(app_module, "WindowsHotkeyService", return_value=service):
                app.enable()
            self.assertIn("第 2 行 占用", app.status.get())

    def test_reset_stops_old_hotkeys_before_saving_defaults(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.json"
            app = self.build_app(path)
            order = []
            app.service = FakeService(log=order)
            app.config_healthy = False
            app.text_vars[0].set("损坏时的临时文本")

            def save(path_value, config):
                order.append("save")
                self.assertEqual(config, default_config())
                return config

            with (
                patch.object(app_module.messagebox, "askyesno", return_value=True),
                patch.object(app_module, "save_config", side_effect=save),
            ):
                app.reset()
            self.assertEqual(order, ["stop", "save"])
            self.assertIsNone(app.service)
            self.assertTrue(app.config_healthy)
            self.assertEqual(app.text_vars[0].get(), default_config().entries[0].text)
            self.assertEqual(app.key_vars[0].get(), "Ctrl+Alt+1")

    def test_poll_events_executes_only_first_fill_and_ignores_queued_burst(self):
        with tempfile.TemporaryDirectory() as directory:
            app = self.build_app(Path(directory) / "config.json")
            app.text_vars[0].set("第一条")
            app.text_vars[1].set("第二条")
            app.events.put((1, "Ctrl+Alt+1"))
            app.events.put((2, "Ctrl+Alt+2"))
            app.poll_events()
            self.assertEqual(app.filler.calls, [(threading.get_ident(), "第一条")])
            self.assertTrue(app.events.empty())
            self.assertIn("已填入：第一条", app.status.get())
            self.assertIn("已忽略连发", app.status.get())
            self.assertEqual(app.root.after_calls[-1], (100, app.poll_events))

    def test_poll_events_discards_events_queued_during_fill(self):
        with tempfile.TemporaryDirectory() as directory:
            app = self.build_app(Path(directory) / "config.json")
            app.text_vars[0].set("第一条")
            app.text_vars[1].set("第二条")
            original_fill = app.filler.fill

            def fill_and_queue_another(text):
                result = original_fill(text)
                if len(app.filler.calls) == 1:
                    app.events.put((2, "Ctrl+Alt+2"))
                return result

            app.filler.fill = fill_and_queue_another
            app.events.put((1, "Ctrl+Alt+1"))
            app.poll_events()
            self.assertEqual(app.filler.calls, [(threading.get_ident(), "第一条")])
            self.assertTrue(app.events.empty())
            self.assertIn("已忽略连发", app.status.get())

    def test_disable_unregisters_and_clears_service(self):
        with tempfile.TemporaryDirectory() as directory:
            app = self.build_app(Path(directory) / "config.json")
            service = FakeService()
            app.service = service
            app.disable()
            self.assertEqual(service.stop_calls, 1)
            self.assertIsNone(app.service)
            self.assertEqual(app.status.get(), "热键已停用")

    def test_close_unregisters_hotkeys_and_destroys_window(self):
        with tempfile.TemporaryDirectory() as directory:
            app = self.build_app(Path(directory) / "config.json")
            service = FakeService()
            app.service = service
            app.close()
            self.assertEqual(service.stop_calls, 1)
            self.assertTrue(app.root.destroyed)

    def test_main_passes_notepad_mode_and_starts_mainloop_only_when_called(self):
        import lol_quick_chat

        root = FakeRoot()
        with (
            patch.object(lol_quick_chat.tk, "Tk", return_value=root),
            patch.object(lol_quick_chat, "QuickChatApp") as app_class,
            patch.object(sys, "argv", ["lol_quick_chat.py", "--test-notepad"]),
        ):
            lol_quick_chat.main()
        expected_path = Path(lol_quick_chat.__file__).with_name("lol_quick_chat_config.json")
        app_class.assert_called_once_with(root, expected_path, True)
        self.assertEqual(root.mainloop_calls, 1)


if __name__ == "__main__":
    unittest.main()
