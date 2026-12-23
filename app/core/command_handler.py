class CommandHandler:
    def __init__(self, application):
        self.application = application
        self.logger = application.logger

        self.commands = {
            "help": self.show_help,
            "status": self.application.show_status,
            "version": self.application.show_version,
            "exit": self.application.stop,
            "quit": self.application.stop,
        }

    def handle(self, command):
        command = command.strip().lower()

        if not command:
            return

        self.logger.info("Received command: %s", command)

        action = self.commands.get(command)

        if action:
            try:
                action()

            except Exception:
                self.logger.exception(
                    "Error while executing command: %s", command
                )
                print("Something went wrong while executing that command.")

        else:
            self.logger.warning("Unknown command: %s", command)
            print("Unknown command. Type 'help' to see commands.")

    def show_help(self):
        print("\nAvailable commands:")

        for command in self.commands:
            print(f"  {command}")