import React from 'react';
import CohortRetentionTable from "@/components/dashboard/CohortRetentionTable";
import ChurnRiskChart from "@/components/dashboard/ChurnRiskChart";
import RevenueImpactChart from "@/components/dashboard/RevenueImpactChart";
import WinBackCampaigns from "@/components/dashboard/WinBackCampaigns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getChurnSummary } from "@/lib/data";
import { Activity, Users, DollarSign, TrendingDown } from "lucide-react";

export default function Home() {
  const summary = getChurnSummary();

  return (
    <main className="flex min-h-screen flex-col p-4 md:p-8 space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Churn Analytics Dashboard</h1>
        <p className="text-muted-foreground text-gray-500">Monitor retention, identify risks, and track win-back efforts.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalCustomers.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{summary.churnRate}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue at Risk</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${summary.revenueAtRisk.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        <RevenueImpactChart />
        <ChurnRiskChart />
      </div>

      <div className="grid gap-4 md:grid-cols-1">
         <CohortRetentionTable />
      </div>

      <div className="grid gap-4 md:grid-cols-1">
         <WinBackCampaigns />
      </div>
    </main>
  );
}
