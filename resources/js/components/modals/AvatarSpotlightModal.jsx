import React, { useEffect } from 'react';
import { initials, storageUrl } from '../../shared/core';

function AvatarSpotlightModal({ open, user, onClose }) {
    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose?.();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    if (!open || !user) return null;

    const profilePhotoUrl = user.photo_url || storageUrl(user.photo);

    return (
        <div className="ig-avatar-overlay" onClick={onClose}>
            <div className="ig-avatar-modal" onClick={(event) => event.stopPropagation()}>
                <div className="ig-avatar-stage">
                    <div className="ig-avatar-ring">
                        {profilePhotoUrl ? (
                            <img src={profilePhotoUrl} alt={user.name || 'Foto profil'} />
                        ) : (
                            <div className="ig-avatar-fallback">{initials(user.name)}</div>
                        )}
                    </div>
                    <h4>{user.name || '-'}</h4>
                    <p>{user.department || user.position || 'Member'}</p>
                </div>
                <p className="ig-avatar-hint">Tap area luar untuk kembali</p>
            </div>
        </div>
    );
}

export default AvatarSpotlightModal;
