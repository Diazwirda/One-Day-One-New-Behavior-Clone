import React from 'react';
import { Avatar } from '../../shared/core';

function LeaderboardRow({ user, rank, onClick }) {
    const medals = { 1: '#1', 2: '#2', 3: '#3' };
    const medalClass = { 1: 'gold', 2: 'silver', 3: 'bronze' };
    const points = Number(user.total_points || 0);
    const pointsLabel = points > 0 ? `+${points}` : `${points}`;
    const isClickable = typeof onClick === 'function';
    const className = `lb-row ${medalClass[rank] || ''} ${isClickable ? 'clickable' : ''}`;
    const content = (
        <>
            <div className="lb-rank">{medals[rank] || `#${rank}`}</div>
            <Avatar user={user} size={44} />
            <div className="lb-info">
                <strong>{user.name}</strong>
                <small>{user.department || '-'}</small>
            </div>
            <div className="lb-points">
                <span>{pointsLabel}</span>
                <small>XP</small>
            </div>
        </>
    );

    if (isClickable) {
        return (
            <button
                type="button"
                className={`${className} lb-row-btn`}
                onClick={() => onClick(user, rank)}
                aria-label={`Lihat detail ${user.name}`}
            >
                {content}
            </button>
        );
    }

    return <div className={className}>{content}</div>;
}

export default LeaderboardRow;
