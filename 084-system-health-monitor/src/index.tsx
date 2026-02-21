import {
  MenuBarExtra,
  openExtensionPreferences,
  showToast,
  Toast,
  getPreferenceValues,
  Icon,
  Color,
} from "@raycast/api";
import { useSystemStats } from "./hooks/useSystemStats.js";
import { generateSparkline } from "./utils/sparkline.js";
import { formatBytes, formatPercentage } from "./utils/format.js";
import React, { useEffect, useRef } from "react";

interface Preferences {
  cpuThreshold?: string;
  memoryThreshold?: string;
  batteryThreshold?: string;
}

export default function Command() {
  const { stats, history, isLoading, error } = useSystemStats();
  const preferences = getPreferenceValues<Preferences>();

  const cpuThreshold = parseInt(preferences.cpuThreshold || "90", 10);
  const memoryThreshold = parseInt(preferences.memoryThreshold || "90", 10);
  const batteryThreshold = parseInt(preferences.batteryThreshold || "20", 10);

  const hasNotifiedRef = useRef<{
    cpu: boolean;
    memory: boolean;
    battery: boolean;
  }>({
    cpu: false,
    memory: false,
    battery: false,
  });

  useEffect(() => {
    if (!stats) return;

    const checkThreshold = (
      value: number,
      threshold: number,
      key: "cpu" | "memory",
      message: string,
    ) => {
      if (value > threshold) {
        if (!hasNotifiedRef.current[key]) {
          showToast({
            style: Toast.Style.Failure,
            title: "System Warning",
            message: `${message}: ${value.toFixed(1)}%`,
          });
          hasNotifiedRef.current[key] = true;
        }
      } else {
        hasNotifiedRef.current[key] = false;
      }
    };

    checkThreshold(stats.cpu, cpuThreshold, "cpu", "High CPU Usage");
    checkThreshold(
      stats.memory.percentage,
      memoryThreshold,
      "memory",
      "High Memory Usage",
    );

    // Battery low check (inverse logic)
    if (stats.battery) {
      if (
        stats.battery.percentage < batteryThreshold &&
        !stats.battery.isCharging
      ) {
        if (!hasNotifiedRef.current.battery) {
          showToast({
            style: Toast.Style.Failure,
            title: "Battery Low",
            message: `${stats.battery.percentage}% remaining`,
          });
          hasNotifiedRef.current.battery = true;
        }
      } else {
        hasNotifiedRef.current.battery = false;
      }
    }
  }, [stats, cpuThreshold, memoryThreshold, batteryThreshold]);

  if (error) {
    return (
      <MenuBarExtra icon={Icon.Warning} title="Error">
        <MenuBarExtra.Item title={`Error: ${error.message}`} />
      </MenuBarExtra>
    );
  }

  if (isLoading || !stats) {
    return <MenuBarExtra isLoading={true} icon={Icon.Circle} />;
  }

  const cpuIcon =
    stats.cpu > cpuThreshold
      ? { source: Icon.ComputerChip, tintColor: Color.Red }
      : Icon.ComputerChip;
  const memIcon =
    stats.memory.percentage > memoryThreshold
      ? { source: Icon.MemoryChip, tintColor: Color.Red }
      : Icon.MemoryChip;

  const title = `CPU ${Math.round(stats.cpu)}% | MEM ${Math.round(stats.memory.percentage)}%`;

  return (
    <MenuBarExtra icon={Icon.Monitor} title={title} tooltip="System Health">
      <MenuBarExtra.Section title="CPU">
        <MenuBarExtra.Item
          icon={cpuIcon}
          title={`Usage: ${formatPercentage(stats.cpu)}`}
          subtitle={generateSparkline(history.cpu)}
        />
      </MenuBarExtra.Section>

      <MenuBarExtra.Section title="Memory">
        <MenuBarExtra.Item
          icon={memIcon}
          title={`Usage: ${formatPercentage(stats.memory.percentage)}`}
          subtitle={generateSparkline(history.memory)}
        />
        <MenuBarExtra.Item
          title={`Used: ${formatBytes(stats.memory.used)} / ${formatBytes(stats.memory.total)}`}
        />
        <MenuBarExtra.Item title={`Free: ${formatBytes(stats.memory.free)}`} />
      </MenuBarExtra.Section>

      {stats.disk && (
        <MenuBarExtra.Section title="Disk (/)">
          <MenuBarExtra.Item
            icon={Icon.HardDrive}
            title={`Usage: ${stats.disk.percentage}%`}
          />
          <MenuBarExtra.Item
            title={`Used: ${stats.disk.used} / ${stats.disk.total}`}
          />
          <MenuBarExtra.Item title={`Free: ${stats.disk.free}`} />
        </MenuBarExtra.Section>
      )}

      {stats.battery && (
        <MenuBarExtra.Section title="Battery">
          <MenuBarExtra.Item
            icon={
              stats.battery.isCharging ? Icon.BatteryCharging : Icon.Battery
            }
            title={`${stats.battery.percentage}%`}
            subtitle={
              stats.battery.isCharging ? "Charging" : stats.battery.timeLeft
            }
          />
        </MenuBarExtra.Section>
      )}

      <MenuBarExtra.Section>
        <MenuBarExtra.Item
          title="Configure Extension"
          onAction={openExtensionPreferences}
        />
      </MenuBarExtra.Section>
    </MenuBarExtra>
  );
}
