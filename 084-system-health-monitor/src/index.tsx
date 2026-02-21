import { MenuBarExtra, getPreferenceValues, Icon, Color } from "@raycast/api";
import { useEffect, useState, useRef } from "react";
import * as monitor from "./monitor";
import { generateSparkline, formatBytes } from "./utils";

interface Preferences {
  cpuWarning: string;
  memoryWarning: string;
}

export default function Command() {
  const [cpuUsage, setCpuUsage] = useState<number>(0);
  const [memoryUsage, setMemoryUsage] = useState<monitor.MemoryUsage | null>(null);
  const [diskUsage, setDiskUsage] = useState<monitor.DiskUsage | null>(null);
  const [batteryStatus, setBatteryStatus] = useState<monitor.BatteryStatus | null>(null);
  const [cpuHistory, setCpuHistory] = useState<number[]>([]);

  const startCpusRef = useRef(monitor.getCPUInfo());

  const preferences = getPreferenceValues<Preferences>();
  const cpuWarning = parseInt(preferences.cpuWarning || "80", 10);
  const memoryWarning = parseInt(preferences.memoryWarning || "80", 10);

  useEffect(() => {
    const fetchStats = async () => {
        try {
            const endCpus = monitor.getCPUInfo();
            const cpu = monitor.calculateCPUUsage(startCpusRef.current, endCpus);
            setCpuUsage(cpu);
            setCpuHistory(prev => {
                const newHistory = [...prev, cpu];
                return newHistory.slice(-10); // Keep last 10
            });
            startCpusRef.current = endCpus;

            setMemoryUsage(monitor.getMemoryUsage());

            try {
                setDiskUsage(await monitor.getDiskUsage());
            } catch (e) {
                // Ignore disk errors in loop
            }

            try {
                setBatteryStatus(await monitor.getBatteryStatus());
            } catch (e) {
                // Ignore battery errors in loop
            }
        } catch (e) {
            console.error("Error fetching stats:", e);
        }
    };

    // Initial fetch
    fetchStats();

    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, []);

  const cpuColor = cpuUsage > cpuWarning ? Color.Red : Color.PrimaryText;
  const memColor = (memoryUsage?.usagePercentage || 0) > memoryWarning ? Color.Red : Color.PrimaryText;

  const sparkline = generateSparkline(cpuHistory, 100);

  const mainIcon = batteryStatus?.isCharging ? Icon.Plug : Icon.Desktop;

  return (
    <MenuBarExtra
        icon={mainIcon}
        title={`${sparkline} ${Math.round(cpuUsage)}%`}
        tooltip="System Health Monitor"
    >
      <MenuBarExtra.Section title="CPU">
        <MenuBarExtra.Item
            title={`Usage: ${Math.round(cpuUsage)}%`}
            icon={{ source: Icon.Circle, tintColor: cpuColor }}
        />
      </MenuBarExtra.Section>

      {memoryUsage && (
      <MenuBarExtra.Section title="Memory">
          <MenuBarExtra.Item
            title={`Usage: ${Math.round(memoryUsage.usagePercentage)}%`}
            subtitle={`${formatBytes(memoryUsage.used)} / ${formatBytes(memoryUsage.total)}`}
            icon={{ source: Icon.Circle, tintColor: memColor }}
          />
      </MenuBarExtra.Section>
      )}

      {diskUsage && (
      <MenuBarExtra.Section title="Disk">
          <MenuBarExtra.Item
            title={`Usage: ${diskUsage.usagePercentage}%`}
            subtitle={`${diskUsage.used} / ${diskUsage.total}`}
            icon={Icon.HardDrive}
          />
      </MenuBarExtra.Section>
      )}

       {batteryStatus && (
      <MenuBarExtra.Section title="Battery">
          <MenuBarExtra.Item
            title={`${batteryStatus.percentage}%${batteryStatus.isCharging ? ' (Charging)' : ''}`}
            subtitle={batteryStatus.timeLeft ? `${batteryStatus.timeLeft} remaining` : undefined}
            icon={batteryStatus.isCharging ? Icon.Plug : Icon.Battery}
          />
      </MenuBarExtra.Section>
       )}
    </MenuBarExtra>
  );
}
