"use client";

import { useState, useEffect } from "react";
import { ExpenseList, type Expense, type Category } from "@/components/ExpenseList";
import { DashboardSummary } from "@/components/DashboardSummary";
import { Button } from "@/components/ui/Button";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseChart } from "@/components/ExpenseChart";
import { PDFExport } from "@/components/PDFExport";

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const fetchData = async () => {
    try {
      const [expRes, catRes] = await Promise.all([
        fetch("/api/expenses"),
        fetch("/api/categories")
      ]);
      const expData = await expRes.json();
      const catData = await catRes.json();
      setExpenses(expData);
      setCategories(catData);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure?")) return;
    try {
      await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      setExpenses(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleSave = async (data: Partial<Expense>) => {
    try {
      if (editingExpense) {
        // Update
        const res = await fetch(`/api/expenses/${editingExpense.id}`, {
          method: "PUT",
          body: JSON.stringify(data),
        });
        const updated = await res.json();
        setExpenses(prev => prev.map(e => e.id === updated.id ? updated : e));
      } else {
        // Create
        const res = await fetch("/api/expenses", {
          method: "POST",
          body: JSON.stringify(data),
        });
        const created = await res.json();
        setExpenses(prev => [created, ...prev]);
      }
      setIsFormOpen(false);
      setEditingExpense(null);
    } catch (error) {
      console.error("Failed to save", error);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex gap-2">
          <PDFExport expenses={expenses} categories={categories} />
          <Button onClick={() => { setEditingExpense(null); setIsFormOpen(true); }}>Add Expense</Button>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg p-4 bg-background rounded shadow-lg overflow-y-auto max-h-[90vh]">
            <ExpenseForm
              categories={categories}
              initialData={editingExpense}
              onSave={handleSave}
              onCancel={() => { setIsFormOpen(false); setEditingExpense(null); }}
            />
          </div>
        </div>
      )}

      <DashboardSummary expenses={expenses} categories={categories} />

      <div className="grid gap-4 md:grid-cols-3">
         <div className="md:col-span-1">
            <ExpenseChart expenses={expenses} categories={categories} />
         </div>
         <div className="md:col-span-2">
            <ExpenseList
              expenses={expenses}
              categories={categories}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
         </div>
      </div>
    </div>
  );
}
