import os from 'node:os';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

export interface MemoryUsage {
  total: number;
  free: number;
  used: number;
  usagePercentage: number;
}

export interface DiskUsage {
  total: string;
  used: string;
  free: string;
  usagePercentage: number;
}

export interface BatteryStatus {
  percentage: number;
  isCharging: boolean;
  timeLeft?: string;
}

export function getCPUInfo(): os.CpuInfo[] {
  return os.cpus();
}

export function calculateCPUUsage(startCpus: os.CpuInfo[], endCpus: os.CpuInfo[]): number {
  let idleDiff = 0;
  let totalDiff = 0;

  if (startCpus.length !== endCpus.length) {
    throw new Error('CPU core counts do not match');
  }

  for (let i = 0; i < startCpus.length; i++) {
    const start = startCpus[i];
    const end = endCpus[i];

    const startTotal = Object.values(start.times).reduce((a, b) => a + b, 0);
    const endTotal = Object.values(end.times).reduce((a, b) => a + b, 0);

    const diff = endTotal - startTotal;
    const idle = end.times.idle - start.times.idle;

    totalDiff += diff;
    idleDiff += idle;
  }

  if (totalDiff === 0) return 0;

  return ((totalDiff - idleDiff) / totalDiff) * 100;
}

export function getMemoryUsage(): MemoryUsage {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  const usagePercentage = (used / total) * 100;

  return {
    total,
    free,
    used,
    usagePercentage,
  };
}

export async function getDiskUsage(): Promise<DiskUsage> {
  try {
    const { stdout } = await execAsync('df -h /');
    // Output format usually:
    // Filesystem      Size   Used  Avail Capacity iused      ifree %iused  Mounted on
    // /dev/disk1s1s1 460Gi   10Gi  200Gi     5%  300k 2000000000    0%   /

    const lines = stdout.trim().split('\n');
    if (lines.length < 2) throw new Error('Unexpected df output');

    const parts = lines[1].split(/\s+/);
    // parts[0]=fs, [1]=size, [2]=used, [3]=avail, [4]=capacity

    const total = parts[1];
    const used = parts[2];
    const free = parts[3];
    const capacityStr = parts[4]; // "5%"
    const usagePercentage = parseInt(capacityStr.replace('%', ''), 10);

    return {
      total,
      used,
      free,
      usagePercentage
    };
  } catch (error) {
    throw new Error(`Failed to get disk usage: ${error}`);
  }
}

export async function getBatteryStatus(): Promise<BatteryStatus | null> {
  try {
    const { stdout } = await execAsync('pmset -g batt');
    // Example output:
    // Now drawing from 'AC Power'
    //  -InternalBattery-0 (id=123456)	100%; charged; 0:00 remaining present: true

    const lines = stdout.trim().split('\n');
    if (lines.length < 2) return null;

    const statusLine = lines[1];
    const percentMatch = statusLine.match(/(\d+)%/);
    const percentage = percentMatch ? parseInt(percentMatch[1], 10) : 0;

    const isDischarging = statusLine.includes('discharging');
    // If not discharging, assume charging or charged (AC connected)

    const timeMatch = statusLine.match(/(\d+:\d+) remaining/);
    const timeLeft = timeMatch ? timeMatch[1] : undefined;

    return {
      percentage,
      isCharging: !isDischarging,
      timeLeft
    };
  } catch (error) {
    // If command fails, assume no battery or not supported
    return null;
  }
}
