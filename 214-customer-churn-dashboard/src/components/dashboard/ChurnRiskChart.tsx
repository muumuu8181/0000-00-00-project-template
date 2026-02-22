"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getChurnRiskDistribution } from "@/lib/data";

const ChurnRiskChart = () => {
  const data = getChurnRiskDistribution();

  return (
    <Card className="w-full h-[400px]">
      <CardHeader>
        <CardTitle>Churn Risk Distribution</CardTitle>
        <CardDescription>Number of customers by risk score (0-100)</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 20,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="riskScore" label={{ value: 'Risk Score', position: 'insideBottom', offset: -10 }} />
            <YAxis label={{ value: 'Customers', angle: -90, position: 'insideLeft' }} />
            <Tooltip
              contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}
            />
            <Bar dataKey="customerCount" name="Customers" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.riskScore >= 70 ? '#ef4444' : entry.riskScore >= 40 ? '#f59e0b' : '#22c55e'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default ChurnRiskChart;
