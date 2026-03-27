import { describe, it, expect } from 'vitest';
import { calculateSubtotal, calculateDiscount, calculateShipping, calculateTax, calculateTotal } from '../../../../CREATE/web/app/src/utils/calculations';
import { CartItem, Coupon } from '../../../../CREATE/web/app/src/types';

describe('Calculation Utilities', () => {

    describe('calculateSubtotal', () => {
        it('should correctly sum items', () => {
            const items: CartItem[] = [
                { id: '1', name: 'A', price: 1000, quantity: 2, description: '', image: '', category: '', stock: 10 },
                { id: '2', name: 'B', price: 500, quantity: 1, description: '', image: '', category: '', stock: 10 }
            ];
            expect(calculateSubtotal(items)).toBe(2500);
        });

        it('should return 0 for empty cart', () => {
            expect(calculateSubtotal([])).toBe(0);
        });
    });

    describe('calculateDiscount', () => {
        it('should apply percentage discount', () => {
            const coupon: Coupon = { code: '10OFF', type: 'percentage', value: 10 };
            expect(calculateDiscount(1000, coupon)).toBe(100);
        });

        it('should apply fixed discount', () => {
            const coupon: Coupon = { code: '500OFF', type: 'fixed', value: 500 };
            expect(calculateDiscount(1000, coupon)).toBe(500);
        });

        it('should not exceed subtotal for fixed discount', () => {
            const coupon: Coupon = { code: '500OFF', type: 'fixed', value: 2000 };
            expect(calculateDiscount(1000, coupon)).toBe(1000);
        });

        it('should return 0 if minOrderAmount not met', () => {
            const coupon: Coupon = { code: '10OFF', type: 'percentage', value: 10, minOrderAmount: 2000 };
            expect(calculateDiscount(1000, coupon)).toBe(0);
        });

        it('should return 0 for FREESHIP coupon', () => {
            const coupon: Coupon = { code: 'FREESHIP', type: 'fixed', value: 0 };
            expect(calculateDiscount(1000, coupon)).toBe(0);
        });
    });

    describe('calculateShipping', () => {
        it('should be 500 if under 5000', () => {
            expect(calculateShipping(4000, 0, null)).toBe(500);
        });

        it('should be 0 if 5000 or more', () => {
            expect(calculateShipping(5000, 0, null)).toBe(0);
        });

        it('should apply free shipping coupon', () => {
            const coupon: Coupon = { code: 'FREESHIP', type: 'fixed', value: 0 };
            expect(calculateShipping(1000, 0, coupon)).toBe(0);
        });

        it('should enforce minOrderAmount for free shipping coupon', () => {
            const coupon: Coupon = { code: 'FREESHIP', type: 'fixed', value: 0, minOrderAmount: 2000 };
            expect(calculateShipping(1000, 0, coupon)).toBe(500);
            expect(calculateShipping(2000, 0, coupon)).toBe(0);
        });
    });

    describe('calculateTax', () => {
        it('should calculate 10% tax on subtotal - discount + shipping', () => {
            expect(calculateTax(1000, 100, 500)).toBe(140); // (1000 - 100 + 500) * 0.1
        });
    });

    describe('calculateTotal', () => {
        it('should sum everything up', () => {
            expect(calculateTotal(1000, 100, 500, 140)).toBe(1540);
        });
    });
});
