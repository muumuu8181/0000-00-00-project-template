import { useEffect, useState, useRef } from "react";
import {
  getMemoryStats,
  getDiskStats,
  getBatteryStats,
  getCpuSnapshot,
  calculateCpuUsage,
  CpuTick,
  MemoryStats,
  DiskStats,
  BatteryStats,
} from "../utils/system.js";
import { getPreferenceValues } from "@raycast/api";

interface Preferences {
  pollInterval?: string;
  cpuThreshold?: string;
  memoryThreshold?: string;
  batteryThreshold?: string;
}

interface Stats {
  cpu: number;
  memory: MemoryStats;
  disk: DiskStats | null;
  battery: BatteryStats | null;
}

interface History {
  cpu: number[];
  memory: number[];
}

export function useSystemStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [history, setHistory] = useState<History>({ cpu: [], memory: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const preferences = getPreferenceValues<Preferences>();
  const intervalMs = parseInt(preferences.pollInterval || "2000", 10);
  const HISTORY_LENGTH = 10;

  // Use ref to persist previous snapshot across renders if needed,
  // but since we use setInterval inside useEffect, a local var inside useEffect is fine.
  // However, strict mode double-invokes effects in dev.
  // Ref is safer.
  const previousCpuSnapshot = useRef<CpuTick[] | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const currentCpuSnapshot = getCpuSnapshot();
        const memory = getMemoryStats();

        let cpuUsage = 0;
        if (previousCpuSnapshot.current) {
          cpuUsage = calculateCpuUsage(
            previousCpuSnapshot.current,
            currentCpuSnapshot,
          );
        }
        previousCpuSnapshot.current = currentCpuSnapshot;

        const disk = await getDiskStats();
        const battery = await getBatteryStats();

        const newStats: Stats = {
          cpu: cpuUsage,
          memory,
          disk,
          battery,
        };

        setStats(newStats);

        setHistory((prev) => {
          const newCpuHistory = [...prev.cpu, cpuUsage];
          if (newCpuHistory.length > HISTORY_LENGTH) newCpuHistory.shift();

          const newMemoryHistory = [...prev.memory, memory.percentage];
          if (newMemoryHistory.length > HISTORY_LENGTH)
            newMemoryHistory.shift();

          return {
            cpu: newCpuHistory,
            memory: newMemoryHistory,
          };
        });

        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Unknown error"));
        setIsLoading(false);
      }
    };

    // Initial fetch
    fetchStats();

    const intervalId = setInterval(fetchStats, intervalMs);

    return () => clearInterval(intervalId);
  }, [intervalMs]);

  return { stats, history, isLoading, error };
}
