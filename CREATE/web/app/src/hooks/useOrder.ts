import { useState, useEffect } from 'react';
import { Order } from '../types';

const ORDER_STORAGE_KEY = 'ecommerce_orders';

export const useOrder = () => {
    const [orders, setOrders] = useState<Order[]>(() => {
        try {
            const stored = localStorage.getItem(ORDER_STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Failed to load orders', e);
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
    }, [orders]);

    const addOrder = (order: Order) => {
        setOrders(prev => [order, ...prev]);
    };

    const getOrder = (id: string) => orders.find(o => o.id === id);

    return { orders, addOrder, getOrder };
};
