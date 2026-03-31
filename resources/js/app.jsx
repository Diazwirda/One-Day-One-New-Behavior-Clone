import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import RootApp from './RootApp.jsx';

const rootElement = document.getElementById('app');

try {
    createRoot(rootElement).render(<RootApp />);
} catch (error) {
    rootElement.innerHTML = `<pre style="color:#b91c1c;padding:20px;">${error?.stack || error}</pre>`;
}
