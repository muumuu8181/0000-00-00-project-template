import logging
import socket
from dataclasses import dataclass
from typing import Optional

import paramiko

from src.models import HostProfile

# Setup file logging
logging.basicConfig(
    filename="ssh_session_manager.log",
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@dataclass
class SSHResult:
    """Result of an SSH operation."""

    success: bool
    message: str
    output: str = ""


class SSHService:
    """Handles SSH connections using Paramiko."""

    def __init__(self, timeout: int = 5):
        self.timeout = timeout

    def _get_connect_kwargs(self, profile: HostProfile) -> dict[str, object]:
        """Helper to build connect kwargs."""
        return {
            "hostname": profile.hostname,
            "port": profile.port,
            "username": profile.username,
            "password": profile.password,
            "key_filename": profile.key_path,
            "timeout": self.timeout,
            "allow_agent": True,
            "look_for_keys": True,
        }

    def test_connection(
        self, profile: HostProfile, jump_host: Optional[HostProfile] = None
    ) -> SSHResult:
        """
        Tests connectivity to the host defined in the profile.
        Supports jump host via direct-tcpip channel.
        Authenticates and runs a simple command ('uptime').
        """
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

        jump_client: Optional[paramiko.SSHClient] = None
        sock = None

        try:
            if jump_host:
                logger.info(f"Connecting via Jump Host: {jump_host.hostname}")
                jump_client = paramiko.SSHClient()
                jump_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

                # Connect to jump host
                # Note: This recursive call supports only 1 level of jump host for now
                # In real world, jump hosts can chain. Paramiko can do it, but let's keep it simple.
                # But wait, jump_client.connect signature needs explicit args.

                # We can't use **kwargs with strict typing easily unless we cast or use explicit args.
                # Let's use helper or just explicit.

                jump_client.connect(
                    hostname=jump_host.hostname,
                    port=jump_host.port,
                    username=jump_host.username,
                    password=jump_host.password,
                    key_filename=jump_host.key_path,
                    timeout=self.timeout,
                    allow_agent=True,
                    look_for_keys=True,
                )

                # Create a channel for tunneling
                transport = jump_client.get_transport()
                if not transport:
                    raise paramiko.SSHException("Jump host transport failed.")

                dest_addr = (profile.hostname, profile.port)
                # direct-tcpip: source address (client) to dest address (target)
                # local_addr can be anything
                sock = transport.open_channel(
                    "direct-tcpip", dest_addr, ("127.0.0.1", 0)
                )
                if not sock:
                    raise paramiko.SSHException("Failed to open channel via jump host.")

            logger.info(f"Connecting to Target: {profile.hostname}")

            # Connect to target
            client.connect(
                hostname=profile.hostname,
                port=profile.port,
                username=profile.username,
                password=profile.password,
                key_filename=profile.key_path,
                timeout=self.timeout,
                allow_agent=True,
                look_for_keys=True,
                sock=sock,  # Use the channel as socket if proxying
            )

            # Run a simple command to verify session works
            stdin, stdout, stderr = client.exec_command("uptime")
            output = stdout.read().decode().strip()
            error = stderr.read().decode().strip()

            # Close explicitly
            client.close()
            if jump_client:
                jump_client.close()

            if error:
                msg = f"Connected but command had stderr: {error}"
                logger.warning(msg)
                return SSHResult(
                    True,
                    "Connected but command had stderr",
                    f"STDOUT: {output}\nSTDERR: {error}",
                )

            logger.info("Connection Successful")
            return SSHResult(True, "Connection successful", output)

        except paramiko.AuthenticationException:
            logger.error("Authentication failed")
            if jump_client:
                jump_client.close()
            return SSHResult(False, "Authentication failed. Check credentials.")
        except paramiko.SSHException as e:
            logger.error(f"SSH Protocol error: {e}")
            if jump_client:
                jump_client.close()
            return SSHResult(False, f"SSH Protocol error: {str(e)}")
        except socket.error as e:
            logger.error(f"Network error: {e}")
            if jump_client:
                jump_client.close()
            return SSHResult(False, f"Network error: {str(e)}")
        except Exception as e:
            logger.exception("Unexpected error")
            if jump_client:
                jump_client.close()
            return SSHResult(False, f"Unexpected error: {str(e)}")
        finally:
            client.close()

    def create_terminal_command(
        self, profile: HostProfile, jump_host: Optional[HostProfile] = None
    ) -> str:
        """
        Returns a shell command to launch an interactive SSH session.
        Supports -J jump_host.
        """
        target_str = f"{profile.username}@{profile.hostname}"
        cmd = f"ssh -p {profile.port} {target_str}"
        if profile.key_path:
            cmd += f" -i {profile.key_path}"

        if jump_host:
            jump_str = f"{jump_host.username}@{jump_host.hostname}"
            if jump_host.port != 22:
                jump_str += f":{jump_host.port}"
            # ssh -J user@jumphost:port target
            # Note: If jump host needs key, -J handles it via config or standard agent usually.
            # Passing -i for jump host specifically via command line arguments is complex (-o ProxyCommand).
            # -J is simplest.
            cmd += f" -J {jump_str}"

        return cmd
