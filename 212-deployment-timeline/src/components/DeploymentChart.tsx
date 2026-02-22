"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Deployment } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { format } from "date-fns";

interface DeploymentChartProps {
  data: Deployment[];
}

interface ChartData {
  date: string;
  success: number;
  failure: number;
  rollback: number;
  total: number;
}

export default function DeploymentChart({ data }: DeploymentChartProps) {
  // Process data for the chart
  // Group by date and count status
  const chartData = data.reduce<ChartData[]>((acc, curr) => {
    const date = format(new Date(curr.timestamp), "yyyy-MM-dd");
    const existing = acc.find((item) => item.date === date);
    if (existing) {
      if (curr.status === "success") existing.success += 1;
      else if (curr.status === "failure") existing.failure += 1;
      else if (curr.status === "rollback") existing.rollback += 1;
      existing.total += 1;
    } else {
      acc.push({
        date,
        success: curr.status === "success" ? 1 : 0,
        failure: curr.status === "failure" ? 1 : 0,
        rollback: curr.status === "rollback" ? 1 : 0,
        total: 1,
      });
    }
    return acc;
  }, []);

  // Sort by date
  chartData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <Card className="w-full h-[400px]">
      <CardHeader>
        <CardTitle>Deployment History</CardTitle>
        <CardDescription>
          Daily deployment counts by status.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="success" stackId="a" fill="#4ade80" />
            <Bar dataKey="failure" stackId="a" fill="#f87171" />
            <Bar dataKey="rollback" stackId="a" fill="#fbbf24" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
