import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// Import CSS if available, otherwise we might need to rely on existing CSS loaded in HTML or create new one.
// The index.html loaded ../assets/styles/app.css. We can import it here to ensure it's bundled if we want,
// or rely on the link tag in index.html. Importing here is safer for Vite.
// ../../assets/styles/app.css resolves to CREATE/web/assets/styles/app.css
import '../../assets/styles/app.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
