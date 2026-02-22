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
import { DailyMetric } from "@/lib/types";

interface Props {
  data: DailyMetric[];
}

export default function TrendChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis yAxisId="left" />
        <YAxis yAxisId="right" orientation="right" />
        <Tooltip />
        <Legend />
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="conversions"
          stroke="#8884d8"
          activeDot={{ r: 8 }}
          name="Conversions"
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="ctr"
          stroke="#82ca9d"
          name="CTR (%)"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
