import pytest
from unittest.mock import MagicMock, patch
from src.ssh import SSHManager
from src.models import HostProfile
from src.storage import ProfileStore

@pytest.fixture
def mock_store():
    store = MagicMock(spec=ProfileStore)
    store.get_profile.return_value = None
    return store

@pytest.fixture
def ssh_manager(mock_store):
    return SSHManager(mock_store)

def test_connect_success(ssh_manager, mock_store):
    profile = HostProfile(id="1", name="Test", hostname="host", username="user")
    mock_store.get_profile.return_value = profile

    with patch('paramiko.SSHClient') as MockSSHClient:
        mock_client = MockSSHClient.return_value
        mock_client.get_transport.return_value.is_active.return_value = True

        client = ssh_manager.connect("1")

        assert client == mock_client
        mock_client.connect.assert_called_with(
            hostname="host",
            port=22,
            username="user",
            sock=None
        )
        assert "1" in ssh_manager.active_connections

def test_connect_with_password(ssh_manager, mock_store):
    profile = HostProfile(id="1", name="Test", hostname="host", username="user", password="pwd")
    mock_store.get_profile.return_value = profile

    with patch('paramiko.SSHClient') as MockSSHClient:
        mock_client = MockSSHClient.return_value

        ssh_manager.connect("1")

        mock_client.connect.assert_called_with(
            hostname="host",
            port=22,
            username="user",
            password="pwd",
            sock=None
        )

def test_connect_fail(ssh_manager, mock_store):
    profile = HostProfile(id="1", name="Test", hostname="host", username="user")
    mock_store.get_profile.return_value = profile

    with patch('paramiko.SSHClient') as MockSSHClient:
        mock_client = MockSSHClient.return_value
        mock_client.connect.side_effect = Exception("Connection failed")

        with pytest.raises(ConnectionError):
            ssh_manager.connect("1")

def test_execute_command(ssh_manager, mock_store):
    # Setup active connection
    profile = HostProfile(id="1", name="Test", hostname="host", username="user")
    mock_store.get_profile.return_value = profile

    with patch('paramiko.SSHClient') as MockSSHClient:
        mock_client = MockSSHClient.return_value
        mock_client.get_transport.return_value.is_active.return_value = True

        # Mock exec_command output
        stdout = MagicMock()
        stdout.read.return_value = b"output"
        stderr = MagicMock()
        stderr.read.return_value = b""
        mock_client.exec_command.return_value = (None, stdout, stderr)

        ssh_manager.active_connections["1"] = mock_client

        out, err = ssh_manager.execute_command("1", "ls")

        assert out == "output"
        assert err == ""
        mock_client.exec_command.assert_called_with("ls")

def test_jump_host_connection(ssh_manager, mock_store):
    jump_profile = HostProfile(id="jump", name="Jump", hostname="jump.com", username="jumpuser")
    target_profile = HostProfile(id="target", name="Target", hostname="target.com", username="targetuser", jump_host_id="jump")

    def get_profile_side_effect(pid):
        if pid == "jump":
            return jump_profile
        if pid == "target":
            return target_profile
        return None

    mock_store.get_profile.side_effect = get_profile_side_effect

    with patch('paramiko.SSHClient') as MockSSHClient:
        mock_jump_client = MagicMock()
        mock_target_client = MagicMock()

        # We need to return different mocks for different instantiations
        MockSSHClient.side_effect = [mock_jump_client, mock_target_client]

        mock_transport = MagicMock()
        mock_jump_client.get_transport.return_value = mock_transport
        mock_transport.is_active.return_value = True

        mock_channel = MagicMock()
        mock_transport.open_channel.return_value = mock_channel

        # Call connect on target
        ssh_manager.connect("target")

        # Check jump host connection
        mock_jump_client.connect.assert_called_with(
            hostname="jump.com", port=22, username="jumpuser", sock=None
        )

        # Check channel creation
        mock_transport.open_channel.assert_called_with(
            "direct-tcpip", ("target.com", 22), ('127.0.0.1', 0)
        )

        # Check target connection using channel
        mock_target_client.connect.assert_called_with(
            hostname="target.com", port=22, username="targetuser", sock=mock_channel
        )
