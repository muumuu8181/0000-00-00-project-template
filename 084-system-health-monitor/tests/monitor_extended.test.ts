import { describe, it, expect, vi } from 'vitest';
import * as monitor from '../src/monitor';
import { exec } from 'node:child_process';

vi.mock('node:child_process', () => {
  return {
    exec: vi.fn(),
  };
});

describe('extended monitor', () => {
  it('should get disk usage', async () => {
    const mockOutput = `Filesystem      Size   Used  Avail Capacity iused      ifree %iused  Mounted on\n/dev/disk1s1s1 460Gi   10Gi  200Gi     5%  300k 2000000000    0%   /`;

    (exec as unknown as ReturnType<typeof vi.fn>).mockImplementation((cmd: string, callback: any) => {
      if (cmd === 'df -h /') {
        callback(null, { stdout: mockOutput, stderr: '' });
      }
    });

    const usage = await monitor.getDiskUsage();
    expect(usage).toEqual({
      total: '460Gi',
      used: '10Gi',
      free: '200Gi',
      usagePercentage: 5
    });
  });

  it('should get battery status (discharging)', async () => {
    const mockOutput = `Now drawing from 'Battery Power'\n -InternalBattery-0 (id=123456)\t65%; discharging; 3:15 remaining present: true`;

    (exec as unknown as ReturnType<typeof vi.fn>).mockImplementation((cmd: string, callback: any) => {
      if (cmd === 'pmset -g batt') {
        callback(null, { stdout: mockOutput, stderr: '' });
      }
    });

    const status = await monitor.getBatteryStatus();
    expect(status).toEqual({
      percentage: 65,
      isCharging: false,
      timeLeft: '3:15'
    });
  });

  it('should get battery status (charging)', async () => {
    const mockOutput = `Now drawing from 'AC Power'\n -InternalBattery-0 (id=123456)\t80%; charging; 0:45 remaining present: true`;

    (exec as unknown as ReturnType<typeof vi.fn>).mockImplementation((cmd: string, callback: any) => {
        if (cmd === 'pmset -g batt') {
            callback(null, { stdout: mockOutput, stderr: '' });
        }
    });

    const status = await monitor.getBatteryStatus();
    expect(status).toEqual({
      percentage: 80,
      isCharging: true,
      timeLeft: '0:45'
    });
  });

  it('should return null for battery status on error', async () => {
    (exec as unknown as ReturnType<typeof vi.fn>).mockImplementation((cmd: string, callback: any) => {
        if (cmd === 'pmset -g batt') {
            callback(new Error('Command failed'), null);
        }
    });

    const status = await monitor.getBatteryStatus();
    expect(status).toBeNull();
  });

  it('should throw error for disk usage on error', async () => {
    (exec as unknown as ReturnType<typeof vi.fn>).mockImplementation((cmd: string, callback: any) => {
        if (cmd === 'df -h /') {
            callback(new Error('Command failed'), null);
        }
    });

    await expect(monitor.getDiskUsage()).rejects.toThrow('Failed to get disk usage');
  });
});
