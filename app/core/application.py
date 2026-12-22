class LutiApp:
    def __init__(self):
        self.name = "Luti"
        self.is_running = False

    def start(self):
        self.is_running = True
        print(f"\n{self.name} is awake.")
        print("Type 'help' to see available commands.")

    def show_help(self):
        print("\nAvailable commands:")
        print("  help   - Show available commands")
        print("  status - Check Luti's status")
        print("  exit   - Shut down Luti")

    def show_status(self):
        print(
            f"\n{self.name} status: "
            f"{'Running' if self.is_running else 'Stopped'}"
        )

    def run(self):
        self.start()

        while self.is_running:
            command = input("\nYou > ").strip().lower()

            if command == "help":
                self.show_help()

            elif command == "status":
                self.show_status()

            elif command in ("exit", "quit"):
                self.stop()

            elif command == "":
                continue

            else:
                print("Unknown command. Type 'help' to see commands.")

    def stop(self):
        self.is_running = False
        print(f"{self.name} has shut down.")