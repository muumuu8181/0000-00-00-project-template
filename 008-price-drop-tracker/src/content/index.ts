import { extractPrice } from '../utils/parser';
import { createChartOverlay } from './chart';
import { Product, MessagePayload } from '../types';

const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const createFloatingButton = (text: string, onClick: () => void) => {
    const button = document.createElement('button');
    button.id = 'price-tracker-fab';
    button.innerText = text;
    button.style.position = 'fixed';
    button.style.bottom = '20px';
    button.style.right = '20px';
    button.style.zIndex = '2147483647'; // Max z-index
    button.style.padding = '10px 20px';
    button.style.backgroundColor = '#007bff';
    button.style.color = 'white';
    button.style.border = 'none';
    button.style.borderRadius = '25px';
    button.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
    button.style.cursor = 'pointer';
    button.style.fontWeight = 'bold';
    button.style.fontFamily = 'Arial, sans-serif';
    button.onclick = onClick;
    return button;
};

const sendMessage = (message: MessagePayload): Promise<any> => {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage(message, (response) => {
            if (chrome.runtime.lastError) {
                console.error('Runtime error:', chrome.runtime.lastError);
                resolve(undefined);
            } else {
                resolve(response);
            }
        });
    });
};

export const init = async () => {
    const priceData = extractPrice(document);
    if (!priceData) {
        return;
    }

    const url = window.location.href;
    const existingProduct = await sendMessage({ type: 'GET_PRODUCT', url });

    if (existingProduct && existingProduct.id) {
        // Update price if needed
        if (Math.abs(existingProduct.currentPrice - priceData.amount) > 0.001) {
            await sendMessage({
                type: 'UPDATE_PRICE',
                id: existingProduct.id,
                price: priceData.amount,
                currency: priceData.currency
            });
            existingProduct.history.push({
                price: priceData.amount,
                currency: priceData.currency,
                timestamp: Date.now()
            });
            existingProduct.currentPrice = priceData.amount;
        }

        const button = createFloatingButton('Price History 📈', () => {
             const existingOverlay = document.getElementById('price-tracker-chart-overlay');
             if (existingOverlay) {
                 existingOverlay.remove();
             } else {
                 const overlay = createChartOverlay(existingProduct.history);
                 document.body.appendChild(overlay);
             }
        });
        document.body.appendChild(button);

    } else {
        const button = createFloatingButton('Track Price ➕', async () => {
            const product: Product = {
                id: generateId(),
                url,
                title: document.title,
                currentPrice: priceData.amount,
                currency: priceData.currency,
                history: [{
                    price: priceData.amount,
                    currency: priceData.currency,
                    timestamp: Date.now()
                }],
                lastChecked: Date.now(),
                threshold: priceData.amount * 0.9
            };

            await sendMessage({ type: 'ADD_PRODUCT', product });
            alert(`Now tracking "${document.title}" at ${priceData.amount} ${priceData.currency}!`);
            window.location.reload();
        });
        document.body.appendChild(button);
    }
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => init());
    } else {
        setTimeout(() => init(), 1000);
    }
}
