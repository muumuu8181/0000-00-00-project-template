import { CartItem, Coupon } from '../types';

export const calculateSubtotal = (items: CartItem[]): number => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

export const calculateDiscount = (subtotal: number, coupon: Coupon | null): number => {
    if (!coupon) return 0;

    // Check minimum order amount
    if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
        return 0;
    }

    if (coupon.code === 'FREESHIP') {
        return 0; // Discount is 0, but shipping will be 0
    }

    if (coupon.type === 'percentage') {
        return Math.floor(subtotal * (coupon.value / 100));
    } else if (coupon.type === 'fixed') {
        return Math.min(coupon.value, subtotal);
    }

    return 0;
};

export const calculateShipping = (subtotal: number, discount: number, coupon: Coupon | null): number => {
    const totalAfterDiscount = subtotal - discount;

    // Free shipping coupon check
    if (coupon && coupon.code === 'FREESHIP' && (!coupon.minOrderAmount || subtotal >= coupon.minOrderAmount)) {
        return 0;
    }

    // Standard free shipping threshold (e.g. 5000 yen)
    if (totalAfterDiscount >= 5000) {
        return 0;
    }

    return 500;
};

export const calculateTax = (subtotal: number, discount: number, shipping: number): number => {
    // Tax is calculated on the total amount including shipping
    const taxableAmount = Math.max(0, subtotal - discount + shipping);
    return Math.floor(taxableAmount * 0.1); // 10% tax
};

export const calculateTotal = (subtotal: number, discount: number, shipping: number, tax: number): number => {
    return Math.max(0, subtotal - discount + shipping + tax);
};
