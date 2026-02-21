import { describe, it, expect, vi } from 'vitest';
import * as monitor from '../src/monitor';
import os from 'node:os';

vi.mock('node:os');

describe('monitor', () => {
  it('should get CPU info', () => {
    const mockCpus = [
      {
        model: 'Intel',
        speed: 1000,
        times: { user: 100, nice: 0, sys: 100, idle: 800, irq: 0 },
      },
    ];
    vi.mocked(os.cpus).mockReturnValue(mockCpus as any);
    expect(monitor.getCPUInfo()).toEqual(mockCpus);
  });

  it('should calculate CPU usage correctly', () => {
    const startCpus = [
      {
        model: 'Intel',
        speed: 1000,
        times: { user: 100, nice: 0, sys: 100, idle: 800, irq: 0 }, // Total: 1000, Idle: 800
      },
    ];
    const endCpus = [
      {
        model: 'Intel',
        speed: 1000,
        times: { user: 200, nice: 0, sys: 200, idle: 1600, irq: 0 }, // Total: 2000, Idle: 1600
      },
    ];
    // Diff: Total 1000, Idle 800. Usage: (1000-800)/1000 = 0.2 = 20%

    const usage = monitor.calculateCPUUsage(startCpus as any, endCpus as any);
    expect(usage).toBe(20);
  });

  it('should handle zero total ticks difference', () => {
      const startCpus = [
      {
        model: 'Intel',
        speed: 1000,
        times: { user: 100, nice: 0, sys: 100, idle: 800, irq: 0 },
      },
    ];
    const endCpus = [
      {
        model: 'Intel',
        speed: 1000,
        times: { user: 100, nice: 0, sys: 100, idle: 800, irq: 0 },
      },
    ];
    const usage = monitor.calculateCPUUsage(startCpus as any, endCpus as any);
    expect(usage).toBe(0);
  });

  it('should throw error on mismatched core counts', () => {
      const startCpus = [{}, {}];
      const endCpus = [{}];
      expect(() => monitor.calculateCPUUsage(startCpus as any, endCpus as any)).toThrow();
  });

  it('should get memory usage correctly', () => {
    vi.mocked(os.totalmem).mockReturnValue(1000);
    vi.mocked(os.freemem).mockReturnValue(400);
    // Used: 600. Usage: 60%

    const usage = monitor.getMemoryUsage();
    expect(usage).toEqual({
      total: 1000,
      free: 400,
      used: 600,
      usagePercentage: 60,
    });
  });
});
