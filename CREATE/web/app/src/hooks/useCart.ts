import { useState, useEffect } from 'react';
import { CartItem, Product, Coupon } from '../types';

const CART_STORAGE_KEY = 'ecommerce_cart';
const COUPON_STORAGE_KEY = 'ecommerce_coupon';

export const useCart = () => {
    const [cartItems, setCartItems] = useState<CartItem[]>(() => {
        try {
            const stored = localStorage.getItem(CART_STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Failed to load cart', e);
            return [];
        }
    });

    const [coupon, setCoupon] = useState<Coupon | null>(() => {
        try {
            const stored = localStorage.getItem(COUPON_STORAGE_KEY);
            return stored ? JSON.parse(stored) : null;
        } catch (e) {
            console.error('Failed to load coupon', e);
            return null;
        }
    });

    useEffect(() => {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    }, [cartItems]);

    useEffect(() => {
        if (coupon) {
            localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(coupon));
        } else {
            localStorage.removeItem(COUPON_STORAGE_KEY);
        }
    }, [coupon]);

    const addToCart = (product: Product, quantity: number = 1) => {
        setCartItems(prev => {
            const existingItem = prev.find(item => item.id === product.id);
            if (existingItem) {
                return prev.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            } else {
                return [...prev, { ...product, quantity }];
            }
        });
    };

    const removeFromCart = (productId: string) => {
        setCartItems(prev => prev.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId: string, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        setCartItems(prev => prev.map(item =>
            item.id === productId ? { ...item, quantity } : item
        ));
    };

    const clearCart = () => {
        setCartItems([]);
        setCoupon(null);
    };

    const applyCoupon = (newCoupon: Coupon | null) => {
        setCoupon(newCoupon);
    };

    return {
        cartItems,
        coupon,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon
    };
};
