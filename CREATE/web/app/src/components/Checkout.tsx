import React, { useState } from 'react';
import { CartItem, Coupon } from '../types';
import { calculateSubtotal, calculateDiscount, calculateShipping, calculateTax, calculateTotal } from '../utils/calculations';

interface CheckoutProps {
    cartItems: CartItem[];
    coupon: Coupon | null;
    onPlaceOrder: (details: { name: string, address: string, email: string }) => void;
    onCancel: () => void;
}

export const Checkout: React.FC<CheckoutProps> = ({ cartItems, coupon, onPlaceOrder, onCancel }) => {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [email, setEmail] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const subtotal = calculateSubtotal(cartItems);
    const discount = calculateDiscount(subtotal, coupon);
    const shipping = calculateShipping(subtotal, discount, coupon);
    const tax = calculateTax(subtotal, discount, shipping);
    const total = calculateTotal(subtotal, discount, shipping, tax);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsProcessing(true);

        // Simulate payment API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        onPlaceOrder({ name, address, email });
        setIsProcessing(false);
    };

    return (
        <div className="checkout">
            <h2>Checkout</h2>
            <div className="order-summary">
                <h3>Order Summary</h3>
                {cartItems.map(item => (
                    <div key={item.id} className="summary-item">
                        <span>{item.name} x {item.quantity}</span>
                        <span>¥{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                ))}
                <div className="summary-totals">
                    <p>Subtotal: ¥{subtotal.toLocaleString()}</p>
                    <p>Discount: -¥{discount.toLocaleString()}</p>
                    <p>Shipping: ¥{shipping.toLocaleString()}</p>
                    <p>Tax: ¥{tax.toLocaleString()}</p>
                    <h3>Total to Pay: ¥{total.toLocaleString()}</h3>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="checkout-form">
                <div className="form-group">
                    <label htmlFor="name">Name</label>
                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="address">Address</label>
                    <input
                        id="address"
                        type="text"
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="actions">
                    <button type="button" onClick={onCancel} className="btn btn-secondary">Cancel</button>
                    <button type="submit" disabled={isProcessing} className="btn btn-primary">
                        {isProcessing ? 'Processing Payment...' : 'Place Order'}
                    </button>
                </div>
            </form>
        </div>
    );
};
