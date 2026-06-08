import React from 'react';
import { IconClose, IconTrash } from '../../shared/core';

function RoomDeleteConfirmModal({ open, room, deleting = false, onClose, onConfirm }) {
    if (!open || !room) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card room-delete-modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-header-title">Hapus Perusahaan</div>
                    <button type="button" className="modal-close-btn" onClick={onClose} disabled={deleting}>
                        <IconClose />
                    </button>
                </div>
                <div className="room-delete-hero">
                    <div className="room-delete-icon">
                        <IconTrash />
                    </div>
                    <div className="room-delete-meta">
                        <strong>{room.name}</strong>
                        <span className="room-delete-tag">Aksi ini tidak bisa dibatalkan</span>
                    </div>
                </div>
                <div className="room-delete-body">
                    <p>Apakah kamu yakin ingin menghapus perusahaan ini?</p>
                    <div className="room-delete-actions">
                        <button type="button" className="room-delete-cancel" onClick={onClose} disabled={deleting}>
                            Batal
                        </button>
                        <button type="button" className="reject-btn room-delete-confirm" onClick={onConfirm} disabled={deleting}>
                            {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RoomDeleteConfirmModal;
