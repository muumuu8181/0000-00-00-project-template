import React from 'react';
import { Order } from '../types';

interface OrderHistoryProps {
    orders: Order[];
}

export const OrderHistory: React.FC<OrderHistoryProps> = ({ orders }) => {
    if (orders.length === 0) {
        return <div className="no-orders">No past orders found.</div>;
    }

    return (
        <div className="order-history">
            <h2>Order History</h2>
            {orders.map(order => (
                <div key={order.id} className="order-card">
                    <div className="order-header">
                        <span>Order #{order.id}</span>
                        <span>{new Date(order.date).toLocaleDateString()}</span>
                        <span className={`status ${order.status}`}>{order.status}</span>
                    </div>
                    <div className="order-items">
                        {order.items.map(item => (
                            <div key={item.id} className="item-row">
                                <span>{item.name} x {item.quantity}</span>
                                <span>¥{(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                    <div className="order-footer">
                        <div className="totals">
                            <p>Subtotal: ¥{order.subtotal.toLocaleString()}</p>
                            <p>Discount: -¥{order.discount.toLocaleString()}</p>
                            <p>Shipping: ¥{order.shipping.toLocaleString()}</p>
                            <p>Tax: ¥{order.tax.toLocaleString()}</p>
                            <h3>Total: ¥{order.total.toLocaleString()}</h3>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
