import React from 'react';
import { Product, CartItem } from '../types';

interface RecommendationsProps {
    products: Product[];
    cartItems: CartItem[];
    addToCart: (product: Product) => void;
}

export const Recommendations: React.FC<RecommendationsProps> = ({ products, cartItems, addToCart }) => {
    // Filter products not in cart
    const recommended = products.filter(p => !cartItems.some(i => i.id === p.id)).slice(0, 3);

    if (recommended.length === 0) {
        return null;
    }

    return (
        <div className="recommendations">
            <h3>You Might Also Like</h3>
            <div className="grid">
                {recommended.map(product => (
                    <div key={product.id} className="card product-card small-card">
                        <img src={product.image} alt={product.name} className="product-image" />
                        <div className="product-info">
                            <h4>{product.name}</h4>
                            <p>¥{product.price.toLocaleString()}</p>
                            <button
                                onClick={() => addToCart(product)}
                                disabled={product.stock === 0}
                                className="btn btn-secondary btn-sm"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
