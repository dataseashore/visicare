import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
const rootEl = document.getElementById('root');
createRoot(rootEl).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)


// Global error listeners to surface silent errors
window.addEventListener('error', (e) => { console.error('Global error:', e.error || e.message); });
window.addEventListener('unhandledrejection', (e) => { console.error('Unhandled rejection:', e.reason); });
