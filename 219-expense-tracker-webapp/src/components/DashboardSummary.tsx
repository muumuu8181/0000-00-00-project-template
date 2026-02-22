"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { type Expense, type Category } from "./ExpenseList";
import { useMemo } from "react";

export function DashboardSummary({ expenses, categories }: { expenses: Expense[], categories: Category[] }) {
  const total = useMemo(() => expenses.reduce((acc, curr) => acc + curr.amount, 0), [expenses]);

  const categoryStats = useMemo(() => {
    // Map categoryId -> {name, limit, spent}
    const stats = new Map<number, { name: string, spent: number, limit: number }>();

    categories.forEach(c => {
      stats.set(c.id, { name: c.name, spent: 0, limit: c.monthlyLimit });
    });

    expenses.forEach(e => {
      if (e.categoryId && stats.has(e.categoryId)) {
        const cat = stats.get(e.categoryId)!;
        cat.spent += e.amount;
      }
    });

    return Array.from(stats.values());
  }, [expenses, categories]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Spending</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${total.toFixed(2)}</div>
        </CardContent>
      </Card>
      {categoryStats.map((cat) => (
        <Card key={cat.name} className={cat.spent > cat.limit && cat.limit > 0 ? "border-red-500 bg-red-50 dark:bg-red-900/10" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{cat.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${cat.spent.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Limit: ${cat.limit.toFixed(2)} {cat.spent > cat.limit && cat.limit > 0 && <span className="text-red-500 font-bold ml-1">Over Budget!</span>}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
