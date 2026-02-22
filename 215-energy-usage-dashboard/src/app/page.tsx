"use client";

import { useEffect, useState } from "react";
import { ViewMode, EnergyData, Device, Alert } from "@/lib/types";
import { UsageChart } from "@/components/dashboard/UsageChart";
import { CostEstimator } from "@/components/dashboard/CostEstimator";
import { PeakAlerts } from "@/components/dashboard/PeakAlerts";
import { DeviceBreakdown } from "@/components/dashboard/DeviceBreakdown";
import { FilterControls } from "@/components/dashboard/FilterControls";
import { Zap } from "lucide-react";

interface DashboardData {
  usageData: EnergyData[];
  summary: {
    totalUsage: number;
    totalCost: number;
  };
  devices: Device[];
  alerts: Alert[];
}

export default function DashboardPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("daily");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/energy?view=${viewMode}`);
        const json = await res.json();
        setData(json);
      } catch (error) {
        console.error("Failed to fetch energy data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [viewMode]);

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50 p-6 space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary rounded-lg text-primary-foreground">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Energy Dashboard</h1>
            <p className="text-muted-foreground">Monitor your consumption and costs</p>
          </div>
        </div>
        <FilterControls viewMode={viewMode} onViewModeChange={setViewMode} />
      </header>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 animate-pulse">
          <div className="h-32 rounded-lg bg-muted" />
          <div className="h-32 rounded-lg bg-muted" />
          <div className="h-32 rounded-lg bg-muted" />
          <div className="h-32 rounded-lg bg-muted" />
          <div className="h-[400px] md:col-span-2 lg:col-span-3 rounded-lg bg-muted" />
          <div className="h-[400px] rounded-lg bg-muted" />
        </div>
      ) : data ? (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <CostEstimator usage={data.summary.totalUsage} cost={data.summary.totalCost} />
            {/* Add more summary cards here if needed */}
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
            <div className="md:col-span-4">
              <UsageChart data={data.usageData} title={`${viewMode.charAt(0).toUpperCase() + viewMode.slice(1)} Usage`} />
            </div>
            <div className="md:col-span-3">
              <PeakAlerts alerts={data.alerts} />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
            <div className="md:col-span-3">
              <DeviceBreakdown devices={data.devices} />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-[50vh] text-muted-foreground">
          Failed to load data. Please try again.
        </div>
      )}
    </div>
  );
}
