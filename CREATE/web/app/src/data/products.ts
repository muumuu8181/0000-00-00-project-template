import { Product } from '../types';

export const initialProducts: Product[] = [
    {
        id: '1',
        name: 'Wireless Noise Cancelling Headphones',
        price: 24800,
        description: 'Premium sound quality with active noise cancellation.',
        image: 'https://placehold.co/400x300?text=Headphones',
        category: 'Electronics',
        stock: 15
    },
    {
        id: '2',
        name: 'Smart Watch Series 5',
        price: 39800,
        description: 'Track your fitness and stay connected.',
        image: 'https://placehold.co/400x300?text=Smart+Watch',
        category: 'Electronics',
        stock: 8
    },
    {
        id: '3',
        name: 'Organic Cotton T-Shirt',
        price: 2500,
        description: 'Comfortable and sustainable everyday wear.',
        image: 'https://placehold.co/400x300?text=T-Shirt',
        category: 'Clothing',
        stock: 50
    },
    {
        id: '4',
        name: 'Running Shoes',
        price: 12000,
        description: 'Lightweight shoes for your daily run.',
        image: 'https://placehold.co/400x300?text=Shoes',
        category: 'Clothing',
        stock: 20
    },
    {
        id: '5',
        name: 'Minimalist Backpack',
        price: 8500,
        description: 'Stylish backpack for work and travel.',
        image: 'https://placehold.co/400x300?text=Backpack',
        category: 'Accessories',
        stock: 12
    },
    {
        id: '6',
        name: 'Mechanical Keyboard',
        price: 15800,
        description: 'Tactile switches for the best typing experience.',
        image: 'https://placehold.co/400x300?text=Keyboard',
        category: 'Electronics',
        stock: 5
    }
];
