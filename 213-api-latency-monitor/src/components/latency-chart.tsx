"use client";

import { LatencyMetric } from "@/lib/types";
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

interface LatencyChartProps {
  data: LatencyMetric[];
}

export function LatencyChart({ data }: LatencyChartProps) {
  const formattedData = data.map((d) => ({
    ...d,
    time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }));

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={formattedData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="p50"
            stroke="#8884d8"
            activeDot={{ r: 8 }}
            name="p50 (ms)"
          />
          <Line type="monotone" dataKey="p95" stroke="#82ca9d" name="p95 (ms)" />
          <Line type="monotone" dataKey="p99" stroke="#ff7300" name="p99 (ms)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
