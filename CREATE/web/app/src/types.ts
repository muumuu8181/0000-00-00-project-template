export interface Product {
    id: string;
    name: string;
    price: number;
    description: string;
    image: string;
    category: string;
    stock: number;
}

export interface CartItem extends Product {
    quantity: number;
}

export type DiscountType = 'percentage' | 'fixed';

export interface Coupon {
    code: string;
    type: DiscountType;
    value: number;
    minOrderAmount?: number;
}

export interface Order {
    id: string;
    items: CartItem[];
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
    date: string;
    status: 'pending' | 'completed' | 'cancelled';
    shippingInfo: {
        name: string;
        address: string;
        email: string;
    };
}

export interface User {
    id: string;
    name: string;
    email: string;
    orders: Order[];
}

export interface AppState {
    view: 'products' | 'cart' | 'checkout' | 'history';
}
