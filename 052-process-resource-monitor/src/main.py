from .tui import ProcessMonitorApp


def main() -> None:
    app = ProcessMonitorApp()
    app.run()


if __name__ == "__main__":
    main()
