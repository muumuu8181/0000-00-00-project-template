import React, { useState } from 'react';
import { useInventory } from './hooks/useInventory';
import { useCart } from './hooks/useCart';
import { useOrder } from './hooks/useOrder';
import { AppState, Product, Order } from './types';
import { calculateSubtotal, calculateDiscount, calculateShipping, calculateTax, calculateTotal } from './utils/calculations';
import { Layout } from './components/Layout';
import { ProductList } from './components/ProductList';
import { Cart } from './components/Cart';
import { Checkout } from './components/Checkout';
import { OrderHistory } from './components/OrderHistory';
import { Recommendations } from './components/Recommendations';
import './index.css';

const App: React.FC = () => {
    const { products, updateStock } = useInventory();
    const { cartItems, coupon, addToCart, removeFromCart, updateQuantity, clearCart, applyCoupon } = useCart();
    const { orders, addOrder } = useOrder();
    const [view, setView] = useState<AppState['view']>('products');

    const subtotal = calculateSubtotal(cartItems);
    const discount = calculateDiscount(subtotal, coupon);
    const shipping = calculateShipping(subtotal, discount, coupon);
    const tax = calculateTax(subtotal, discount, shipping);
    const total = calculateTotal(subtotal, discount, shipping, tax);

    const handlePlaceOrder = (details: { name: string, address: string, email: string }) => {
        // Create order
        const newOrder: Order = {
            id: Date.now().toString(),
            items: cartItems,
            subtotal,
            discount,
            shipping,
            tax,
            total,
            date: new Date().toISOString(),
            status: 'completed',
            shippingInfo: details
        };

        // Update inventory
        cartItems.forEach(item => {
            updateStock(item.id, item.quantity);
        });

        // Add to history
        addOrder(newOrder);

        // Clear cart
        clearCart();

        // Navigate to history or success page
        alert('Order placed successfully!');
        setView('history');
    };

    const handleAddToCart = (product: Product) => {
        // Check stock
        const currentInCart = cartItems.find(item => item.id === product.id)?.quantity || 0;
        if (currentInCart < product.stock) {
            addToCart(product, 1);
        } else {
            alert('Not enough stock!');
        }
    };

    return (
        <Layout view={view} setView={setView} cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}>
            {view === 'products' && (
                <>
                    <ProductList products={products} addToCart={handleAddToCart} />
                    <Recommendations products={products} cartItems={cartItems} addToCart={handleAddToCart} />
                </>
            )}

            {view === 'cart' && (
                <>
                    <Cart
                        cartItems={cartItems}
                        coupon={coupon}
                        updateQuantity={updateQuantity}
                        removeFromCart={removeFromCart}
                        applyCoupon={applyCoupon}
                        checkout={() => setView('checkout')}
                    />
                    <Recommendations products={products} cartItems={cartItems} addToCart={handleAddToCart} />
                </>
            )}

            {view === 'checkout' && (
                <Checkout
                    cartItems={cartItems}
                    coupon={coupon}
                    onPlaceOrder={handlePlaceOrder}
                    onCancel={() => setView('cart')}
                />
            )}

            {view === 'history' && (
                <OrderHistory orders={orders} />
            )}
        </Layout>
    );
};

export default App;
