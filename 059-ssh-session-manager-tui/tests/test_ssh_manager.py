import socket
from unittest.mock import MagicMock, patch

import pytest
from paramiko import AuthenticationException

from src.models import HostProfile
from src.ssh_manager import SSHService


@pytest.fixture
def ssh_service() -> SSHService:
    return SSHService(timeout=1)


@pytest.fixture
def mock_profile() -> HostProfile:
    return HostProfile(
        hostname="example.com", username="user", port=22, password="password"
    )


def test_connection_success(ssh_service: SSHService, mock_profile: HostProfile) -> None:
    with patch("paramiko.SSHClient") as MockClient:
        client_instance = MockClient.return_value

        mock_stdout = MagicMock()
        mock_stdout.read.return_value = b"up 10 days"
        mock_stderr = MagicMock()
        mock_stderr.read.return_value = b""

        client_instance.exec_command.return_value = (None, mock_stdout, mock_stderr)

        result = ssh_service.test_connection(mock_profile)

        assert result.success is True
        assert "up 10 days" in result.output
        client_instance.connect.assert_called_once()
        client_instance.close.assert_called()


def test_connection_auth_failure(
    ssh_service: SSHService, mock_profile: HostProfile
) -> None:
    with patch("paramiko.SSHClient") as MockClient:
        client_instance = MockClient.return_value
        client_instance.connect.side_effect = AuthenticationException("Bad password")

        result = ssh_service.test_connection(mock_profile)

        assert result.success is False
        assert "Authentication failed" in result.message


def test_connection_network_error(
    ssh_service: SSHService, mock_profile: HostProfile
) -> None:
    with patch("paramiko.SSHClient") as MockClient:
        client_instance = MockClient.return_value
        client_instance.connect.side_effect = socket.error("Connection refused")

        result = ssh_service.test_connection(mock_profile)

        assert result.success is False
        assert "Network error" in result.message


def test_command_stderr(ssh_service: SSHService, mock_profile: HostProfile) -> None:
    with patch("paramiko.SSHClient") as MockClient:
        client_instance = MockClient.return_value

        mock_stdout = MagicMock()
        mock_stdout.read.return_value = b""
        mock_stderr = MagicMock()
        mock_stderr.read.return_value = b"Some error occurred"

        client_instance.exec_command.return_value = (None, mock_stdout, mock_stderr)

        result = ssh_service.test_connection(mock_profile)

        assert result.success is True
        assert "Connected but command had stderr" in result.message
        assert "Some error occurred" in result.output


def test_create_terminal_command(
    ssh_service: SSHService, mock_profile: HostProfile
) -> None:
    cmd = ssh_service.create_terminal_command(mock_profile)
    assert "ssh -p 22 user@example.com" in cmd

    mock_profile.key_path = "/path/to/key"
    cmd = ssh_service.create_terminal_command(mock_profile)
    assert "-i /path/to/key" in cmd


def test_create_terminal_command_with_jump(
    ssh_service: SSHService, mock_profile: HostProfile
) -> None:
    jump_host = HostProfile(hostname="jump", username="juser", port=2222)
    cmd = ssh_service.create_terminal_command(mock_profile, jump_host)
    assert "-J juser@jump:2222" in cmd


def test_connection_with_jump(
    ssh_service: SSHService, mock_profile: HostProfile
) -> None:
    jump_host = HostProfile(hostname="jump", username="juser")

    with patch("paramiko.SSHClient") as MockClient:
        mock_target_client = MagicMock()
        mock_jump_client = MagicMock()
        MockClient.side_effect = [mock_target_client, mock_jump_client]

        # Configure jump client
        mock_transport = MagicMock()
        mock_jump_client.get_transport.return_value = mock_transport
        mock_channel = MagicMock()
        mock_transport.open_channel.return_value = mock_channel

        # Configure target client exec
        mock_stdout = MagicMock()
        mock_stdout.read.return_value = b"success"
        mock_stderr = MagicMock()
        mock_stderr.read.return_value = b""
        mock_target_client.exec_command.return_value = (None, mock_stdout, mock_stderr)

        result = ssh_service.test_connection(mock_profile, jump_host)

        assert result.success is True

        # Verify jump connection
        # Need to check call args loosely because of many default args
        assert mock_jump_client.connect.call_count == 1
        assert mock_jump_client.connect.call_args[1]["hostname"] == "jump"

        # Verify tunnel
        mock_transport.open_channel.assert_called_with(
            "direct-tcpip", (mock_profile.hostname, mock_profile.port), ("127.0.0.1", 0)
        )

        # Verify target connection used sock
        assert mock_target_client.connect.call_count == 1
        assert mock_target_client.connect.call_args[1]["sock"] == mock_channel
