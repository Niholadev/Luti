from app.core.command_handler import CommandHandler


class LutiApp:
    def __init__(self):
        self.name = "Luti"
        self.is_running = False

        self.command_handler = CommandHandler(self)

    def start(self):
        self.is_running = True
        print(f"\n{self.name} is awake.")
        print("Type 'help' to see available commands.")

    def show_status(self):
        print(
            f"\n{self.name} status: "
            f"{'Running' if self.is_running else 'Stopped'}"
        )

    def run(self):
        self.start()

        while self.is_running:
            command = input("\nYou > ")
            self.command_handler.handle(command)

    def stop(self):
        self.is_running = False
        print(f"{self.name} has shut down.")