import unittest
from unittest.mock import Mock

from app.core.command_handler import CommandHandler


class TestCommandHandler(unittest.TestCase):

    def setUp(self):
        self.application = Mock()
        self.handler = CommandHandler(self.application)

    def test_status_command(self):
        self.handler.handle("status")

        self.application.show_status.assert_called_once()

    def test_version_command(self):
        self.handler.handle("version")

        self.application.show_version.assert_called_once()

    def test_exit_command(self):
        self.handler.handle("exit")

        self.application.stop.assert_called_once()

    def test_unknown_command(self):
        self.handler.handle("unknown")

        self.application.stop.assert_not_called()


if __name__ == "__main__":
    unittest.main()