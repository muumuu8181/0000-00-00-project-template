"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { PRMetric } from "@/lib/types";

interface PRTurnaroundChartProps {
  data: PRMetric[];
}

export function PRTurnaroundChart({ data }: PRTurnaroundChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300} className="min-h-[300px]" id="pr-chart">
      <LineChart
        data={data}
        margin={{
          top: 20,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="averageTurnaroundTime"
          stroke="#8884d8"
          activeDot={{ r: 8 }}
          name="Avg Turnaround (Hrs)"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
