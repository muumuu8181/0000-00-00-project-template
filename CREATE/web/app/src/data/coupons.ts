import { Coupon } from '../types';

export const availableCoupons: Coupon[] = [
    {
        code: 'SAVE10',
        type: 'percentage',
        value: 10,
        minOrderAmount: 0
    },
    {
        code: 'SUMMER2025',
        type: 'fixed',
        value: 1000,
        minOrderAmount: 5000
    },
    {
        code: 'FREESHIP',
        type: 'fixed',
        value: 0, // Logic will handle this as free shipping
        minOrderAmount: 3000
    }
];
