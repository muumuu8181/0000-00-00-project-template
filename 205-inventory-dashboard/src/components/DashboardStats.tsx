import React from 'react';
import { Product } from '@/lib/types';

interface DashboardStatsProps {
  products: Product[];
}

export function DashboardStats({ products }: DashboardStatsProps) {
  const totalProducts = products.length;
  const lowStockCount = products.filter(p => p.quantity <= p.lowStockThreshold).length;
  const totalValue = products.reduce((acc, p) => acc + (p.price * p.quantity), 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-gray-500 text-sm uppercase font-semibold">Total Products</h3>
        <p className="text-3xl font-bold text-gray-800">{totalProducts}</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-gray-500 text-sm uppercase font-semibold">Low Stock Items</h3>
        <p className={`text-3xl font-bold ${lowStockCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
          {lowStockCount}
        </p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-gray-500 text-sm uppercase font-semibold">Total Inventory Value</h3>
        <p className="text-3xl font-bold text-gray-800">
          ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
    </div>
  );
}
