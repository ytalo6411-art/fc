import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';

const saved = localStorage.getItem('bfc_theme');
if (saved === 'light' || saved === 'dark') document.documentElement.setAttribute('data-theme', saved);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* offline-first silencioso */ });
  });
}
