import React, { useEffect, useState } from 'react';
import { Avatar, IconClose, storageUrl } from '../../shared/core';
import AvatarSpotlightModal from './AvatarSpotlightModal';

function UserDetailModal({ open, user, onClose }) {
    const [avatarSpotlightOpen, setAvatarSpotlightOpen] = useState(false);

    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose?.();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    useEffect(() => {
        if (!open) {
            setAvatarSpotlightOpen(false);
        }
    }, [open, user?.id]);

    if (!open || !user) return null;

    const score = Number(user.total_points || 0);
    const scoreLabel = score > 0 ? `+${score}` : `${score}`;
    const profilePhotoUrl = storageUrl(user.photo);

    return (
        <>
            <div className="user-detail-overlay" onClick={onClose}>
                <div className="user-detail-modal" onClick={(event) => event.stopPropagation()}>
                    <div className="user-detail-header">
                        <strong>Detail User</strong>
                        <button type="button" className="image-preview-close" onClick={onClose} aria-label="Tutup detail user">
                            <IconClose />
                        </button>
                    </div>
                    <div className="user-detail-body">
                        <div className="user-detail-top">
                            <button
                                type="button"
                                className={`user-detail-avatar-btn ${profilePhotoUrl ? 'has-photo' : ''}`}
                                onClick={() => {
                                    setAvatarSpotlightOpen(true);
                                }}
                                aria-label={`Lihat tampilan profil ${user.name}`}
                            >
                                <Avatar user={user} size={68} />
                            </button>
                            <div className="user-detail-main">
                                <h4>{user.name || '-'}</h4>
                                <p>{user.department || '-'}</p>
                                <small>Klik avatar untuk tampilan profil</small>
                            </div>
                            <div className="user-detail-rank">#{user.rank || '-'}</div>
                        </div>
                        <div className="user-detail-grid">
                            <div className="user-detail-item">
                                <span>Email</span>
                                <strong>{user.email || '-'}</strong>
                            </div>
                            <div className="user-detail-item">
                                <span>Jabatan</span>
                                <strong>{user.position || '-'}</strong>
                            </div>
                            <div className="user-detail-item">
                                <span>Umur</span>
                                <strong>{user.age ?? '-'}</strong>
                            </div>
                            <div className="user-detail-item">
                                <span>Total Poin</span>
                                <strong>{scoreLabel}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <AvatarSpotlightModal
                open={avatarSpotlightOpen}
                user={user}
                onClose={() => setAvatarSpotlightOpen(false)}
            />
        </>
    );
}

export default UserDetailModal;
