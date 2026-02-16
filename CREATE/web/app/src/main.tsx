import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './wallet.css';

const rootElement = document.getElementById('wallet-root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
    console.error("Wallet root element not found!");
}
