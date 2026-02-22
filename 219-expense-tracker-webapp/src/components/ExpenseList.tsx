"use client";

import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export type Expense = {
  id: number;
  amount: number;
  description: string;
  date: string;
  categoryId: number | null;
  receiptPath: string | null;
};

export type Category = {
  id: number;
  name: string;
  monthlyLimit: number;
};

export function ExpenseList({ expenses, categories, onDelete, onEdit }: {
  expenses: Expense[],
  categories: Category[],
  onDelete: (id: number) => void,
  onEdit: (expense: Expense) => void
}) {
  const getCategoryName = (id: number | null) => {
    if (!id) return "Uncategorized";
    return categories.find(c => c.id === id)?.name || "Unknown";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Expenses</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {expenses.length === 0 && <p className="text-muted-foreground">No expenses recorded.</p>}
          {expenses.map((expense) => (
            <div key={expense.id} className="flex items-center justify-between border-b pb-2 last:border-0">
              <div>
                <p className="font-medium">{expense.description}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(expense.date).toLocaleDateString()} - {getCategoryName(expense.categoryId)}
                </p>
                {expense.receiptPath && (
                  <div className="mt-1">
                    {expense.receiptPath.startsWith('data:image') ? (
                       <img src={expense.receiptPath} alt="Receipt" className="h-12 w-auto object-cover rounded border" />
                    ) : (
                      <a href={expense.receiptPath} target="_blank" rel="noreferrer" className="text-xs text-blue-500 underline">
                        View Receipt
                      </a>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold">${expense.amount.toFixed(2)}</span>
                <Button variant="outline" size="sm" onClick={() => onEdit(expense)}>Edit</Button>
                <Button variant="destructive" size="sm" onClick={() => onDelete(expense.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
