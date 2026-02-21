/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import Command from '../src/index';
import '@testing-library/jest-dom';

// Mock monitor
vi.mock('../src/monitor', () => {
  return {
    getCPUInfo: () => [],
    calculateCPUUsage: () => 50,
    getMemoryUsage: () => ({ usagePercentage: 40, used: 100, total: 200 }),
    getDiskUsage: async () => ({ usagePercentage: 10, used: '10G', total: '100G' }),
    getBatteryStatus: async () => ({ percentage: 80, isCharging: true, timeLeft: '1:00' }),
  };
});

// Mock utils
vi.mock('../src/utils', () => {
  return {
    generateSparkline: () => 'SPARK',
    formatBytes: (b: number) => `${b}B`,
  };
});

describe('Command', () => {
  it('renders and fetches stats', async () => {
    render(<Command />);

    await waitFor(() => {
      // Check title updates: "SPARK 50%"
      // Title attribute on menubar-extra div
      const el = screen.getByTestId('menubar-extra');
      expect(el).toHaveAttribute('title', 'SPARK 50%');
    });

    // CPU Usage
    expect(screen.getByText(/Usage: 50%/)).toBeInTheDocument();

    // Memory Usage: "Usage: 40% 100B / 200B"
    // Note: subtitle is concatenated in mock
    expect(screen.getByText(/Usage: 40%/)).toBeInTheDocument();
    expect(screen.getByText(/100B \/ 200B/)).toBeInTheDocument();

    // Disk Usage: "Usage: 10% 10G / 100G"
    expect(screen.getByText(/Usage: 10%/)).toBeInTheDocument();
    expect(screen.getByText(/10G \/ 100G/)).toBeInTheDocument();

    // Battery: "80% (Charging) 1:00 remaining"
    expect(screen.getByText(/80% \(Charging\) 1:00 remaining/)).toBeInTheDocument();
  });
});
