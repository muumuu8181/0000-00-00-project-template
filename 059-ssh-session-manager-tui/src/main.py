import os
import sys
from dotenv import load_dotenv
from .tui import SSHSessionManagerApp
from .storage import ProfileStore
from .ssh import SSHManager

def main():
    load_dotenv()

    key = os.getenv("SSH_MANAGER_KEY")
    if not key:
        print("Error: SSH_MANAGER_KEY not found in environment variables.")
        print("Please set it in .env or environment.")
        print("You can generate one using: python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\"")
        sys.exit(1)

    store_path = os.getenv("SSH_MANAGER_STORE", "profiles.json")

    try:
        store = ProfileStore(store_path, key)
    except Exception as e:
        print(f"Error loading profiles: {e}")
        sys.exit(1)

    ssh_manager = SSHManager(store)

    app = SSHSessionManagerApp(store, ssh_manager)
    app.run()

if __name__ == "__main__":
    main()
