import React from 'react';
import { useCounter } from '../../shared/core';

function StatCard({ label, value, emoji, color }) {
    const numericValue = Number(value);
    const isNumeric = Number.isFinite(numericValue);
    const animated = useCounter(isNumeric ? numericValue : 0);
    return (
        <div className={`stat-card stat-${color}`}>
            <span className="stat-emoji">{emoji}</span>
            <h3 className="stat-num">{isNumeric ? animated : (value ?? '-')}</h3>
            <p className="stat-label">{label}</p>
        </div>
    );
}

export default StatCard;
