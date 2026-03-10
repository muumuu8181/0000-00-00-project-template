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

interface ServiceFrequencyChartProps {
  data: Deployment[];
}

interface ServiceCount {
  service: string;
  count: number;
}

export default function ServiceFrequencyChart({ data }: ServiceFrequencyChartProps) {
  const chartData = data.reduce<ServiceCount[]>((acc, curr) => {
    const existing = acc.find(item => item.service === curr.service);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ service: curr.service, count: 1 });
    }
    return acc;
  }, []);

  return (
    <Card className="w-full h-[400px]">
      <CardHeader>
        <CardTitle>Deploy Frequency by Service</CardTitle>
        <CardDescription>
          Number of deployments per service.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{
              top: 5,
              right: 30,
              left: 40,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="service" type="category" width={100} />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#82ca9d" name="Deployments" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
