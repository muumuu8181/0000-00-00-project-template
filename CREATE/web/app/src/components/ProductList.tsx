import React from 'react';
import { Product } from '../types';

interface ProductListProps {
    products: Product[];
    addToCart: (product: Product) => void;
}

export const ProductList: React.FC<ProductListProps> = ({ products, addToCart }) => {
    return (
        <div className="product-list">
            <h2>Products</h2>
            <div className="grid">
                {products.map(product => (
                    <div key={product.id} className="card product-card">
                        <img src={product.image} alt={product.name} className="product-image" />
                        <div className="product-info">
                            <h3>{product.name}</h3>
                            <p className="price">¥{product.price.toLocaleString()}</p>
                            <p className="description">{product.description}</p>
                            <p className="stock">Stock: {product.stock}</p>
                            <button
                                onClick={() => addToCart(product)}
                                disabled={product.stock === 0}
                                className="btn btn-primary"
                            >
                                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
