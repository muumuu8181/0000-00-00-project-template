import { describe, it, expect, vi, beforeEach } from "vitest";
import { getMemoryStats, getDiskStats, getBatteryStats, getCpuSnapshot, calculateCpuUsage } from "../src/utils/system.js";
import os from "os";
import { execPromise } from "../src/utils/exec.js";

// Mock execPromise
vi.mock("../src/utils/exec.js", () => ({
  execPromise: vi.fn(),
}));

// Mock os
vi.mock("os", async () => {
    const actual = await vi.importActual<typeof import("os")>("os");
    return {
        default: {
            ...actual,
            cpus: vi.fn(),
            totalmem: vi.fn(),
            freemem: vi.fn(),
        },
        cpus: vi.fn(),
        totalmem: vi.fn(),
        freemem: vi.fn(),
    };
});

describe("System Stats", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("Memory", () => {
    it("should calculate memory usage correctly", () => {
      vi.mocked(os.totalmem).mockReturnValue(16 * 1024 * 1024 * 1024); // 16GB
      vi.mocked(os.freemem).mockReturnValue(8 * 1024 * 1024 * 1024);  // 8GB free

      const stats = getMemoryStats();
      expect(stats.percentage).toBeCloseTo(50);
      expect(stats.used).toBe(8 * 1024 * 1024 * 1024);
    });
  });

  describe("Disk", () => {
    it("should parse df output correctly (macOS style)", async () => {
        // Filesystem 1024-blocks Used Available Capacity Mounted on
        const mockDfK = `Filesystem 1024-blocks Used Available Capacity Mounted on
/dev/disk1   500000000   250000000 250000000    50%    /`;

      vi.mocked(execPromise).mockResolvedValue({ stdout: mockDfK, stderr: "" });

      const stats = await getDiskStats();

      expect(vi.mocked(execPromise)).toHaveBeenCalledWith("df -Pk /");

      expect(stats).not.toBeNull();
      if (stats) {
          expect(stats.percentage).toBe(50);
          expect(stats.total).toContain("GB");
      }
    });

    it("should handle disk errors gracefully", async () => {
      vi.mocked(execPromise).mockRejectedValue(new Error("Command failed"));
      const stats = await getDiskStats();
      expect(stats).toBeNull();
    });
  });

  describe("Battery", () => {
    it("should parse pmset output correctly (Charging)", async () => {
      const mockOutput = `Now drawing from 'AC Power'
 -InternalBattery-0 (id=123)	80%; charging; 1:30 remaining present: true`;

      vi.mocked(execPromise).mockResolvedValue({ stdout: mockOutput, stderr: "" });

      const stats = await getBatteryStats();
      expect(stats).not.toBeNull();
      if (stats) {
          expect(stats.percentage).toBe(80);
          expect(stats.isCharging).toBe(true);
          expect(stats.timeLeft).toBe("1:30");
      }
    });

    it("should parse pmset output correctly (Discharging)", async () => {
       const mockOutput = `Now drawing from 'Battery Power'
 -InternalBattery-0 (id=123)	45%; discharging; 2:15 remaining present: true`;

       vi.mocked(execPromise).mockResolvedValue({ stdout: mockOutput, stderr: "" });

       const stats = await getBatteryStats();
       expect(stats).not.toBeNull();
       if (stats) {
           expect(stats.percentage).toBe(45);
           expect(stats.isCharging).toBe(false);
           expect(stats.timeLeft).toBe("2:15");
       }
    });

    it("should handle missing battery (e.g. desktop)", async () => {
        vi.mocked(execPromise).mockResolvedValue({ stdout: "No battery", stderr: "" });
        const stats = await getBatteryStats();
        expect(stats).toBeNull();
    });
  });

  describe("CPU", () => {
      it("should return cpu snapshot", () => {
          const mockCpus = [
              { model: "Intel", speed: 2000, times: { user: 100, nice: 0, sys: 50, idle: 100, irq: 0 } },
              { model: "Intel", speed: 2000, times: { user: 100, nice: 0, sys: 50, idle: 100, irq: 0 } }
          ];
          // @ts-ignore
          vi.mocked(os.cpus).mockReturnValue(mockCpus);

          const snapshot = getCpuSnapshot();
          expect(snapshot.length).toBe(2);
          expect(snapshot[0].user).toBe(100);
      });

      it("should calculate usage between snapshots", () => {
        const start = [
            { user: 100, nice: 0, sys: 50, idle: 100, irq: 0 }
        ];
        // After 100 ticks: 50 user, 50 idle
        const end = [
            { user: 150, nice: 0, sys: 50, idle: 150, irq: 0 } // +50 user, +50 idle. Total +100. Usage 50%
        ];

        const usage = calculateCpuUsage(start, end);
        expect(usage).toBeCloseTo(50);
      });
  });
});
