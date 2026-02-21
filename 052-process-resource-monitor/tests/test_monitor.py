from collections.abc import Generator
from unittest.mock import MagicMock, patch

import pytest

from src.monitor import SystemMonitor


@pytest.fixture
def mock_psutil_module() -> Generator[MagicMock, None, None]:
    with patch("src.monitor.psutil") as mock_psutil:
        # Define mock exceptions
        class NoSuchProcess(Exception):
            pass

        class AccessDenied(Exception):
            pass

        class ZombieProcess(Exception):
            pass

        mock_psutil.NoSuchProcess = NoSuchProcess
        mock_psutil.AccessDenied = AccessDenied
        mock_psutil.ZombieProcess = ZombieProcess

        # Mock system stats returns
        mock_psutil.cpu_percent.return_value = 15.0
        mock_psutil.virtual_memory.return_value.percent = 45.0

        yield mock_psutil


def test_initialization(mock_psutil_module: MagicMock) -> None:
    monitor = SystemMonitor(history_len=10)
    assert len(monitor.cpu_history) == 10
    assert len(monitor.memory_history) == 10
    assert list(monitor.cpu_history) == [0.0] * 10

    # Check if cpu_percent was primed
    mock_psutil_module.cpu_percent.assert_called()


def test_get_system_stats(mock_psutil_module: MagicMock) -> None:
    monitor = SystemMonitor()
    stats = monitor.get_system_stats()

    assert stats.cpu_percent == 15.0
    assert stats.memory_percent == 45.0
    assert stats.cpu_history[-1] == 15.0
    assert stats.memory_history[-1] == 45.0


def test_get_processes_normal(mock_psutil_module: MagicMock) -> None:
    # Setup mock process
    p = MagicMock()
    p.pid = 123
    p.create_time.return_value = 1000.0

    # Mock as_dict return
    info = {
        "pid": 123,
        "name": "test_proc",
        "username": "user",
        "cpu_percent": 10.5,
        "memory_percent": 5.2,
        "status": "running",
        "num_threads": 4,
        "io_counters": MagicMock(read_bytes=1024, write_bytes=2048),
    }
    p.as_dict.return_value = info

    mock_psutil_module.process_iter.return_value = [p]

    monitor = SystemMonitor()
    procs = monitor.get_processes()

    assert len(procs) == 1
    proc = procs[0]
    assert proc.pid == 123
    assert proc.name == "test_proc"
    assert proc.cpu_percent == 10.5
    assert proc.read_bytes == 1024


def test_get_processes_access_denied(mock_psutil_module: MagicMock) -> None:
    # Setup process that raises AccessDenied on as_dict
    p = MagicMock()
    p.pid = 999
    p.create_time.return_value = 2000.0
    p.as_dict.side_effect = mock_psutil_module.AccessDenied()

    mock_psutil_module.process_iter.return_value = [p]

    monitor = SystemMonitor()
    procs = monitor.get_processes()

    # Should be skipped
    assert len(procs) == 0


def test_pid_reuse(mock_psutil_module: MagicMock) -> None:
    # Scenario: PID 100 exists (time=1000), then next call PID 100 exists (time=2000)
    p1 = MagicMock()
    p1.pid = 100
    p1.create_time.return_value = 1000.0
    p1.as_dict.return_value = {"pid": 100, "name": "old", "io_counters": None}

    monitor = SystemMonitor()

    # First iteration
    mock_psutil_module.process_iter.return_value = [p1]
    monitor.get_processes()
    # Verify cached
    assert monitor._procs[100] == p1

    # Second iteration - new process object, same PID, new time
    p2 = MagicMock()
    p2.pid = 100
    p2.create_time.return_value = 2000.0
    p2.as_dict.return_value = {"pid": 100, "name": "new", "io_counters": None}

    mock_psutil_module.process_iter.return_value = [p2]
    procs = monitor.get_processes()

    assert len(procs) == 1
    assert procs[0].name == "new"
    assert monitor._procs[100] == p2


def test_kill_process_success(mock_psutil_module: MagicMock) -> None:
    monitor = SystemMonitor()

    p_mock = MagicMock()
    mock_psutil_module.Process.return_value = p_mock

    assert monitor.kill_process(123) is True
    mock_psutil_module.Process.assert_called_with(123)
    p_mock.terminate.assert_called_once()


def test_kill_process_fail(mock_psutil_module: MagicMock) -> None:
    monitor = SystemMonitor()

    # Mock Process constructor raising exception
    mock_psutil_module.Process.side_effect = mock_psutil_module.AccessDenied()

    assert monitor.kill_process(999) is False
