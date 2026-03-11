'use client';
import { useEffect, useState } from 'react';
import { Product } from '@/lib/types';
import { ProductTable } from '@/components/ProductTable';
import { ProductForm } from '@/components/ProductForm';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);

  const fetchProducts = () => {
    setLoading(true);
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreate = async (data: Omit<Product, 'id'>) => {
    try {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        // Also log transaction for initial stock? Maybe not for now.
        setIsEditing(false);
        fetchProducts();
    } catch (e) {
        console.error(e);
        alert('Failed to create product');
    }
  };

  const handleUpdate = async (data: Omit<Product, 'id'>) => {
    if (!editingProduct) return;
    try {
        await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        setIsEditing(false);
        setEditingProduct(undefined);
        fetchProducts();
    } catch (e) {
        console.error(e);
        alert('Failed to update product');
    }
  };

  const handleDelete = async (id: number) => {
    try {
        await fetch(`/api/products/${id}`, { method: 'DELETE' });
        fetchProducts();
    } catch (e) {
        console.error(e);
        alert('Failed to delete product');
    }
  };

  if (loading && !products.length) return <div className="text-center py-10">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
        {!isEditing && (
          <button
            onClick={() => { setEditingProduct(undefined); setIsEditing(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Add Product
          </button>
        )}
      </div>

      {isEditing ? (
        <ProductForm
          initialData={editingProduct}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          onCancel={() => { setIsEditing(false); setEditingProduct(undefined); }}
        />
      ) : (
        <ProductTable
          products={products}
          onEdit={(p) => { setEditingProduct(p); setIsEditing(true); }}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
