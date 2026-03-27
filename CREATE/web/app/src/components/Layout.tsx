import React, { ReactNode } from 'react';
import { AppState } from '../types';

interface LayoutProps {
    children: ReactNode;
    view: AppState['view'];
    setView: (view: AppState['view']) => void;
    cartCount: number;
}

export const Layout: React.FC<LayoutProps> = ({ children, view, setView, cartCount }) => {
    return (
        <div className="layout">
            <header className="header">
                <h1 onClick={() => setView('products')}>E-Commerce Shop</h1>
                <nav>
                    <button
                        className={view === 'products' ? 'active' : ''}
                        onClick={() => setView('products')}
                    >
                        Products
                    </button>
                    <button
                        className={view === 'history' ? 'active' : ''}
                        onClick={() => setView('history')}
                    >
                        Orders
                    </button>
                    <button
                        className={view === 'cart' ? 'active cart-btn' : 'cart-btn'}
                        onClick={() => setView('cart')}
                    >
                        Cart ({cartCount})
                    </button>
                </nav>
            </header>
            <main className="content">
                {children}
            </main>
            <footer className="footer">
                <p>&copy; 2025 E-Commerce Shop. All rights reserved.</p>
            </footer>
        </div>
    );
};
