import unittest

from app.core.application import LutiApp


class TestLutiApp(unittest.TestCase):

    def setUp(self):
        self.luti = LutiApp()

    def test_initial_state(self):
        self.assertFalse(self.luti.is_running)

    def test_start_application(self):
        self.luti.start()

        self.assertTrue(self.luti.is_running)

    def test_stop_application(self):
        self.luti.start()
        self.luti.stop()

        self.assertFalse(self.luti.is_running)


if __name__ == "__main__":
    unittest.main()