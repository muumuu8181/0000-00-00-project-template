"use client";

import { useEffect, useState } from "react";
import {
  FunnelChart,
} from "@/components/analytics/FunnelChart";
import {
  RetentionCohort,
} from "@/components/analytics/RetentionCohort";
import {
  SessionHistogram,
} from "@/components/analytics/SessionHistogram";
import {
  GeoDistribution,
} from "@/components/analytics/GeoDistribution";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getFunnelData,
  getCohortData,
  getSessionDurationData,
  getGeoData,
  FunnelStep,
  CohortData,
  SessionDurationData,
  GeoData,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState("30");
  const [loading, setLoading] = useState(true);

  // Data state
  const [funnelData, setFunnelData] = useState<FunnelStep[]>([]);
  const [cohortData, setCohortData] = useState<CohortData[]>([]);
  const [sessionData, setSessionData] = useState<SessionDurationData[]>([]);
  const [geoData, setGeoData] = useState<GeoData[]>([]);

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    const timer = setTimeout(() => {
      // In a real app, timeRange would change the query.
      // Here we just re-fetch mock data, maybe adjusting parameters if our mock supported it fully.
      // We do pass days to getFunnelData.

      const days = parseInt(timeRange);
      setFunnelData(getFunnelData(days));
      setCohortData(getCohortData());
      setSessionData(getSessionDurationData());
      setGeoData(getGeoData());

      setLoading(false);
    }, 500); // 500ms delay to show loading state if we implemented it, or just smoothness.

    return () => clearTimeout(timer);
  }, [timeRange]);

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="w-[180px]"
            aria-label="Select time range"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
            <option value="365">Last year</option>
          </Select>
        </div>
      </div>

      {/* KPI Cards could go here */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    {funnelData.length > 0 ? funnelData[0].users.toLocaleString() : "..."}
                </div>
                <p className="text-xs text-muted-foreground">+20.1% from last month</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Now</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">+573</div>
                <p className="text-xs text-muted-foreground">+201 since last hour</p>
            </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
             {loading ? <div className="h-[300px] flex items-center justify-center">Loading...</div> : <FunnelChart data={funnelData} />}
        </div>
        <div className="col-span-3">
             {loading ? <div className="h-[300px] flex items-center justify-center">Loading...</div> : <GeoDistribution data={geoData} />}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
            {loading ? <div className="h-[300px] flex items-center justify-center">Loading...</div> : <RetentionCohort data={cohortData} />}
        </div>
         <div className="col-span-3">
            {loading ? <div className="h-[300px] flex items-center justify-center">Loading...</div> : <SessionHistogram data={sessionData} />}
        </div>
      </div>
    </div>
  );
}
