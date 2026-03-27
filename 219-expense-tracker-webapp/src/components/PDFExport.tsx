"use client";

import { Button } from "@/components/ui/Button";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Expense {
  id: number;
  amount: number;
  description: string;
  date: string;
  categoryId: number | null;
}

interface Category {
  id: number;
  name: string;
}

export function PDFExport({ expenses, categories }: { expenses: Expense[], categories: Category[] }) {
  const handleExport = () => {
    const doc = new jsPDF();

    doc.text("Expense Report", 14, 20);

    const tableData = expenses.map(e => [
      new Date(e.date).toLocaleDateString(),
      e.description,
      categories.find(c => c.id === e.categoryId)?.name || "Uncategorized",
      `$${e.amount.toFixed(2)}`
    ]);

    autoTable(doc, {
      head: [["Date", "Description", "Category", "Amount"]],
      body: tableData,
      startY: 30,
    });

    // @ts-ignore
    const finalY = doc.lastAutoTable?.finalY || 40;

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    doc.text(`Total: $${total.toFixed(2)}`, 14, finalY + 10);

    doc.save("expenses.pdf");
  };

  return <Button onClick={handleExport} variant="outline">Export PDF</Button>;
}
