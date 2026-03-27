import { useState, useEffect } from 'react';
import { Product } from '../types';
import { initialProducts } from '../data/products';

const STORAGE_KEY = 'ecommerce_inventory';

export const useInventory = () => {
    const [products, setProducts] = useState<Product[]>(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : initialProducts;
        } catch (e) {
            console.error('Failed to load inventory', e);
            return initialProducts;
        }
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    }, [products]);

    const updateStock = (productId: string, quantityToDeduct: number) => {
        setProducts(prevProducts => prevProducts.map(p => {
            if (p.id === productId) {
                return { ...p, stock: Math.max(0, p.stock - quantityToDeduct) };
            }
            return p;
        }));
    };

    const getProduct = (id: string) => products.find(p => p.id === id);

    return { products, updateStock, getProduct };
};
