import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppShell from './AppShell';

function RootApp() {
    return (
        <BrowserRouter>
            <AppShell />
        </BrowserRouter>
    );
}

export default RootApp;
