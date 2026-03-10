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
import { SprintVelocity } from "@/lib/types";

interface VelocityChartProps {
  data: SprintVelocity[];
}

export function VelocityChart({ data }: VelocityChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300} className="min-h-[300px]" id="velocity-chart">
      <BarChart
        data={data}
        margin={{
          top: 20,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="sprint" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="commitment" fill="#8884d8" name="Commitment" />
        <Bar dataKey="velocity" fill="#82ca9d" name="Velocity" />
      </BarChart>
    </ResponsiveContainer>
  );
}
