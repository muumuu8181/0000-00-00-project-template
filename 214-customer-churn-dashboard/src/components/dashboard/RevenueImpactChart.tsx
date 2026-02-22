"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getRevenueImpact } from "@/lib/data";

const RevenueImpactChart = () => {
  const data = getRevenueImpact();

  return (
    <Card className="w-full h-[400px]">
      <CardHeader>
        <CardTitle>Revenue Impact</CardTitle>
        <CardDescription>Monthly revenue lost vs. saved</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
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
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
            <Legend verticalAlign="top" height={36}/>
            <Area type="monotone" dataKey="revenueLost" stackId="1" stroke="#ef4444" fill="#ef4444" name="Lost Revenue" />
            <Area type="monotone" dataKey="revenueSaved" stackId="1" stroke="#22c55e" fill="#22c55e" name="Saved Revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default RevenueImpactChart;
