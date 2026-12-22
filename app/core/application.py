from app.core.command_handler import CommandHandler
from app.core.config import AppConfig


class LutiApp:
    def __init__(self):
        self.name = AppConfig.APP_NAME
        self.version = AppConfig.VERSION
        self.is_running = False

        self.command_handler = CommandHandler(self)

    def start(self):
        self.is_running = True

        print(f"\n{self.name} is awake.")
        print("Type 'help' to see available commands.")

    def show_status(self):
        status = "Running" if self.is_running else "Stopped"
        print(f"\n{self.name} status: {status}")

    def show_version(self):
        print(f"\n{self.name} version {self.version}")
        print(AppConfig.DESCRIPTION)

    def run(self):
        self.start()

        while self.is_running:
            command = input("\nYou > ")
            self.command_handler.handle(command)

    def stop(self):
        self.is_running = False
        print(f"{self.name} has shut down.")