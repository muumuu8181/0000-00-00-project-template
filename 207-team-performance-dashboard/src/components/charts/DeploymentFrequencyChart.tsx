"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { DeploymentFrequency } from "@/lib/types";

interface DeploymentFrequencyChartProps {
  data: DeploymentFrequency[];
}

export function DeploymentFrequencyChart({ data }: DeploymentFrequencyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300} className="min-h-[300px]" id="deployment-chart">
      <AreaChart
        data={data}
        margin={{
          top: 10,
          right: 30,
          left: 0,
          bottom: 0,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="week" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#82ca9d"
          fill="#82ca9d"
          name="Deployments"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
