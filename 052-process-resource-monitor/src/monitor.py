from collections import deque
from dataclasses import dataclass

import psutil


@dataclass
class ProcessInfo:
    pid: int
    name: str
    username: str
    cpu_percent: float
    memory_percent: float
    status: str
    num_threads: int
    read_bytes: int
    write_bytes: int


@dataclass
class SystemStats:
    cpu_percent: float
    memory_percent: float
    cpu_history: list[float]
    memory_history: list[float]


class SystemMonitor:
    def __init__(self, history_len: int = 60):
        self.history_len = history_len
        # Initialize history with zeros
        self.cpu_history: deque[float] = deque([0.0] * history_len, maxlen=history_len)
        self.memory_history: deque[float] = deque([0.0] * history_len, maxlen=history_len)

        # Cache for process objects to maintain CPU percent state
        self._procs: dict[int, psutil.Process] = {}

        # Prime system CPU percent
        psutil.cpu_percent(interval=None)

    def get_system_stats(self) -> SystemStats:
        # Get system-wide stats
        # interval=None is non-blocking
        cpu = psutil.cpu_percent(interval=None)
        mem = psutil.virtual_memory().percent

        self.cpu_history.append(cpu)
        self.memory_history.append(mem)

        return SystemStats(
            cpu_percent=cpu,
            memory_percent=mem,
            cpu_history=list(self.cpu_history),
            memory_history=list(self.memory_history),
        )

    def get_processes(self) -> list[ProcessInfo]:
        procs_list: list[ProcessInfo] = []
        new_cache: dict[int, psutil.Process] = {}

        # Iterate over all running processes
        for p in psutil.process_iter():
            try:
                pid = p.pid
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                # Should not happen with process_iter yielding, but safety first
                continue

            # Retrieve or update process in cache
            if pid in self._procs:
                proc_obj = self._procs[pid]
                try:
                    # Check for PID reuse using create_time
                    # If create_time access fails, we replace the process to be safe
                    if proc_obj.create_time() != p.create_time():
                        proc_obj = p
                except (psutil.NoSuchProcess, psutil.AccessDenied):
                    proc_obj = p
            else:
                proc_obj = p

            # Store in new cache
            new_cache[pid] = proc_obj

            # Fetch stats
            try:
                # We use as_dict to get everything in one go.
                # Calling this on the persisted proc_obj ensures cpu_percent is calculated correctly.
                attrs = [
                    "pid",
                    "name",
                    "username",
                    "cpu_percent",
                    "memory_percent",
                    "status",
                    "num_threads",
                    "io_counters",
                ]
                p_info = proc_obj.as_dict(attrs=attrs)

                # Handle IO counters safely
                io = p_info.get("io_counters")
                read_bytes = getattr(io, "read_bytes", 0) if io else 0
                write_bytes = getattr(io, "write_bytes", 0) if io else 0

                proc = ProcessInfo(
                    pid=p_info.get("pid") or pid,
                    name=p_info.get("name") or "Unknown",
                    username=p_info.get("username") or "N/A",
                    cpu_percent=p_info.get("cpu_percent") or 0.0,
                    memory_percent=p_info.get("memory_percent") or 0.0,
                    status=p_info.get("status") or "Unknown",
                    num_threads=p_info.get("num_threads") or 0,
                    read_bytes=read_bytes,
                    write_bytes=write_bytes,
                )
                procs_list.append(proc)
            except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                # Process died or access denied during info retrieval
                if pid in new_cache:
                    del new_cache[pid]
                continue
            except Exception:
                # Catch-all
                if pid in new_cache:
                    del new_cache[pid]
                continue

        # Update the main cache
        self._procs = new_cache
        return procs_list

    def kill_process(self, pid: int) -> bool:
        """
        Kills a process by PID.
        Returns True if signal was sent, False if process not found or permission denied.
        """
        try:
            p = psutil.Process(pid)
            p.terminate()
            return True
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            return False
        except Exception:
            return False
