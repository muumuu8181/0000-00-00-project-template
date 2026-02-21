import paramiko
import logging
from typing import Tuple, Dict, Any
from .storage import ProfileStore

logging.basicConfig(
    filename='connection_history.log',
    level=logging.INFO,
    format='%(asctime)s - %(message)s'
)

class SSHManager:
    def __init__(self, store: ProfileStore):
        self.store = store
        self.active_connections: Dict[str, paramiko.SSHClient] = {}

    def connect(self, profile_id: str) -> paramiko.SSHClient:
        """Connects to a host profile, handling jump hosts recursively."""

        if profile_id in self.active_connections:
            # Check if connection is still active
            client = self.active_connections[profile_id]
            transport = client.get_transport()
            if transport and transport.is_active():
                return client
            else:
                del self.active_connections[profile_id]

        profile = self.store.get_profile(profile_id)
        if not profile:
            raise ValueError(f"Profile {profile_id} not found")

        sock = None
        if profile.jump_host_id:
            # Recursively connect to jump host
            try:
                jump_client = self.connect(profile.jump_host_id)
                transport = jump_client.get_transport()
                if not transport:
                     raise ConnectionError(f"Jump host {profile.jump_host_id} not connected")

                # Open direct-tcpip channel
                # We need destination address (profile.hostname, profile.port)
                # Source address can be localhost
                dest_addr = (profile.hostname, profile.port)
                src_addr = ('127.0.0.1', 0)
                sock = transport.open_channel("direct-tcpip", dest_addr, src_addr)
            except Exception as e:
                raise ConnectionError(f"Failed to connect via jump host: {e}")

        # Connect to target host
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

        connect_kwargs: Dict[str, Any] = {
            'hostname': profile.hostname,
            'port': profile.port,
            'username': profile.username,
            'sock': sock
        }

        if profile.password:
            connect_kwargs['password'] = profile.password

        if profile.key_path:
            connect_kwargs['key_filename'] = profile.key_path

        try:
            client.connect(**connect_kwargs)
            self.active_connections[profile_id] = client
            logging.info(f"Connected to {profile.name} ({profile.hostname})")
            return client
        except Exception as e:
            if sock:
                sock.close()
            logging.error(f"Failed to connect to {profile.name} ({profile.hostname}): {e}")
            raise ConnectionError(f"Failed to connect to {profile.name}: {e}")

    def disconnect(self, profile_id: str):
        if profile_id in self.active_connections:
            try:
                self.active_connections[profile_id].close()
            except Exception:
                pass
            del self.active_connections[profile_id]

    def execute_command(self, profile_id: str, command: str) -> Tuple[str, str]:
        if profile_id not in self.active_connections:
             # Try to reconnect? For now, raise error.
            raise ConnectionError("Not connected")

        client = self.active_connections[profile_id]
        transport = client.get_transport()
        if not transport or not transport.is_active():
             raise ConnectionError("Connection dropped")

        stdin, stdout, stderr = client.exec_command(command)
        return stdout.read().decode(), stderr.read().decode()

    def get_shell(self, profile_id: str):
         if profile_id not in self.active_connections:
            raise ConnectionError("Not connected")
         client = self.active_connections[profile_id]
         return client.invoke_shell()
