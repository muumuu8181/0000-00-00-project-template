"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { type Expense, type Category } from "./ExpenseList";
import { useMemo } from "react";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"];

export function ExpenseChart({ expenses, categories }: { expenses: Expense[], categories: Category[] }) {
  const data = useMemo(() => {
    const stats: Record<string, number> = {};
    expenses.forEach(e => {
      const catName = categories.find(c => c.id === e.categoryId)?.name || "Uncategorized";
      stats[catName] = (stats[catName] || 0) + e.amount;
    });
    return Object.entries(stats).map(([name, value]) => ({ name, value }));
  }, [expenses, categories]);

  if (expenses.length === 0) return null;

  return (
    <Card className="h-[350px]">
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
