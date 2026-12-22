
from app.core.application import LutiApp


def main():
    luti = LutiApp()

    luti.start()

    print(f"Application running: {luti.is_running}")

    luti.run()

if __name__ == "__main__":
    main()
