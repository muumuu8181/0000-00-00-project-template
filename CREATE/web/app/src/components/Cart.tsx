import React, { useState } from 'react';
import { CartItem, Coupon } from '../types';
import { availableCoupons } from '../data/coupons';
import { calculateSubtotal, calculateDiscount, calculateShipping, calculateTax, calculateTotal } from '../utils/calculations';

interface CartProps {
    cartItems: CartItem[];
    coupon: Coupon | null;
    updateQuantity: (id: string, quantity: number) => void;
    removeFromCart: (id: string) => void;
    applyCoupon: (coupon: Coupon | null) => void;
    checkout: () => void;
}

export const Cart: React.FC<CartProps> = ({
    cartItems,
    coupon,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    checkout
}) => {
    const [couponCode, setCouponCode] = useState(coupon ? coupon.code : '');
    const [couponError, setCouponError] = useState('');

    const subtotal = calculateSubtotal(cartItems);
    const discount = calculateDiscount(subtotal, coupon);
    const shipping = calculateShipping(subtotal, discount, coupon);
    const tax = calculateTax(subtotal, discount, shipping);
    const total = calculateTotal(subtotal, discount, shipping, tax);

    const handleApplyCoupon = () => {
        setCouponError('');
        if (!couponCode) {
            applyCoupon(null);
            return;
        }

        const found = availableCoupons.find(c => c.code === couponCode);
        if (found) {
            applyCoupon(found);
        } else {
            setCouponError('Invalid coupon code');
            applyCoupon(null);
        }
    };

    if (cartItems.length === 0) {
        return <div className="cart-empty">Your cart is empty.</div>;
    }

    return (
        <div className="cart">
            <h2>Shopping Cart</h2>
            <table className="cart-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {cartItems.map(item => (
                        <tr key={item.id}>
                            <td>{item.name}</td>
                            <td>¥{item.price.toLocaleString()}</td>
                            <td>
                                <input
                                    type="number"
                                    min="1"
                                    max={item.stock}
                                    value={item.quantity}
                                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                                />
                            </td>
                            <td>¥{(item.price * item.quantity).toLocaleString()}</td>
                            <td>
                                <button onClick={() => removeFromCart(item.id)} className="btn btn-danger">Remove</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="cart-summary">
                <div className="coupon-section">
                    <input
                        type="text"
                        placeholder="Coupon Code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                    />
                    <button onClick={handleApplyCoupon} className="btn btn-secondary">Apply</button>
                    {couponError && <p className="error">{couponError}</p>}
                    {coupon && <p className="success">Coupon applied: {coupon.code}</p>}
                </div>

                <div className="totals">
                    <p>Subtotal: ¥{subtotal.toLocaleString()}</p>
                    <p>Discount: -¥{discount.toLocaleString()}</p>
                    <p>Shipping: ¥{shipping.toLocaleString()}</p>
                    <p>Tax (10%): ¥{tax.toLocaleString()}</p>
                    <h3>Total: ¥{total.toLocaleString()}</h3>
                    <button onClick={checkout} className="btn btn-primary btn-large">Proceed to Checkout</button>
                </div>
            </div>
        </div>
    );
};
