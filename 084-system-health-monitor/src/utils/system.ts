import os from "os";
import { execPromise } from "./exec.js";

export interface CpuTick {
  user: number;
  nice: number;
  sys: number;
  idle: number;
  irq: number;
}

export interface MemoryStats {
  total: number;
  free: number;
  used: number;
  percentage: number;
}

export interface DiskStats {
  total: string;
  used: string;
  free: string;
  percentage: number;
}

export interface BatteryStats {
  percentage: number;
  isCharging: boolean;
  timeLeft: string; // "1:30" or "Unknown"
}

export function getMemoryStats(): MemoryStats {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  const percentage = (used / total) * 100;

  return { total, free, used, percentage };
}

export async function getDiskStats(): Promise<DiskStats | null> {
  try {
    // macOS/Linux: df -Pk /
    // Output example:
    // Filesystem     1024-blocks      Used Available Capacity Mounted on
    // /dev/disk3s1s1   494384788 123456789 123456789      50% /
    const { stdout } = await execPromise("df -Pk /");
    const lines = stdout.trim().split("\n");
    if (lines.length < 2) return null;

    const parts = lines[1].split(/\s+/);
    // standard df -k: Filesystem 1024-blocks Used Available Capacity Mounted on
    // parts[1] is Total (1K blocks), parts[2] is Used, parts[3] is Available, parts[4] is Capacity %

    if (parts.length < 5) return null;

    const totalBytes = parseInt(parts[1], 10) * 1024;
    const usedBytes = parseInt(parts[2], 10) * 1024;
    const freeBytes = parseInt(parts[3], 10) * 1024; // Available

    // Capacity usually has '%'
    const percentage = parseInt(parts[4].replace("%", ""), 10);

    return {
      total: (totalBytes / 1024 / 1024 / 1024).toFixed(1) + " GB",
      used: (usedBytes / 1024 / 1024 / 1024).toFixed(1) + " GB",
      free: (freeBytes / 1024 / 1024 / 1024).toFixed(1) + " GB",
      percentage,
    };
  } catch (error) {
    console.error("Failed to get disk stats:", error);
    return null;
  }
}

export async function getBatteryStats(): Promise<BatteryStats | null> {
  try {
    // macOS: pmset -g batt
    // Output example:
    // Now drawing from 'Battery Power'
    // -InternalBattery-0 (id=1234567)	55%; discharging; 3:15 remaining present: true
    const { stdout } = await execPromise("pmset -g batt");

    const percentageMatch = stdout.match(/(\d+)%/);
    // "discharging" implies not charging. "AC attached; not charging" implies connected but full or holding.
    // simpler: "discharging" -> false.
    const isDischarging = stdout.includes("discharging");
    const isCharging = !isDischarging;

    const timeMatch = stdout.match(/(\d+:\d+) remaining/);

    if (percentageMatch) {
      return {
        percentage: parseInt(percentageMatch[1], 10),
        isCharging,
        timeLeft: timeMatch ? timeMatch[1] : "Unknown",
      };
    }
    return null;
  } catch (error) {
    // If command fails (e.g. Linux), return null
    return null;
  }
}

export function getCpuSnapshot(): CpuTick[] {
  return os.cpus().map((cpu) => cpu.times);
}

export function calculateCpuUsage(
  startTicks: CpuTick[],
  endTicks: CpuTick[],
): number {
  let totalUser = 0;
  let totalSystem = 0;
  let totalIdle = 0;
  let totalOther = 0;

  for (let i = 0; i < startTicks.length; i++) {
    const start = startTicks[i];
    const end = endTicks[i];

    if (!end) continue;

    const user = end.user - start.user;
    const sys = end.sys - start.sys;
    const idle = end.idle - start.idle;
    const irq = end.irq - start.irq;
    const nice = end.nice - start.nice;

    totalUser += user;
    totalSystem += sys;
    totalIdle += idle;
    totalOther += irq + nice;
  }

  const total = totalUser + totalSystem + totalIdle + totalOther;
  if (total === 0) return 0;

  const usage = ((total - totalIdle) / total) * 100;
  return usage;
}
