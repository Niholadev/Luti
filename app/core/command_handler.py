class CommandHandler:
    def __init__(self, application):
        self.application = application

    def handle(self, command):
        command = command.strip().lower()

        if command == "help":
            self.show_help()

        elif command == "status":
            self.application.show_status()

        elif command in ("exit", "quit"):
            self.application.stop()

        elif command == "":
            return

        else:
            print("Unknown command. Type 'help' to see commands.")

    def show_help(self):
        print("\nAvailable commands:")
        print("  help   - Show available commands")
        print("  status - Check Luti's status")
        print("  exit   - Shut down Luti")