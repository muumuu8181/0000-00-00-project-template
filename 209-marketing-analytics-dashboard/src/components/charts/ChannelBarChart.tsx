"use client";

import {
  BarChart,
  Bar,
  Rectangle,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { AttributionData } from "@/lib/types";

interface Props {
  data: AttributionData[];
}

export default function ChannelBarChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="channel" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar
          dataKey="conversions"
          fill="#8884d8"
          activeBar={<Rectangle fill="pink" stroke="blue" />}
          name="Conversions"
        />
        <Bar
          dataKey="revenue"
          fill="#82ca9d"
          activeBar={<Rectangle fill="gold" stroke="purple" />}
          name="Revenue ($)"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
