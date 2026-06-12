import React, { useEffect } from 'react';
import { IconClose } from '../../shared/core';

/**
 * Confirmation modal for deleting a rule.
 * Replaces the native window.confirm() dialog.
 */
function RuleDeleteConfirmModal({ open, rule, deleting = false, onClose, onConfirm }) {
    useEffect(() => {
        if (!open) return undefined;
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose?.();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [open, onClose]);

    if (!open || !rule) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-card rule-delete-modal"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="modal-header">
                    <div className="modal-header-title">Hapus Peraturan</div>
                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                        disabled={deleting}
                        aria-label="Tutup"
                    >
                        <IconClose />
                    </button>
                </div>

                {/* Hero */}
                <div className="rule-delete-hero">
                    <div className="rule-delete-icon" aria-hidden="true">🗑️</div>
                    <div className="rule-delete-meta">
                        <strong>{rule.name}</strong>
                        {rule.category && <span className="rule-delete-category">{rule.category}</span>}
                    </div>
                </div>

                {/* Body */}
                <div className="rule-delete-body">
                    <p>
                        Apakah kamu yakin ingin menghapus peraturan ini?
                    </p>
                    <div className="rule-delete-info">
                        <span className="rule-delete-info-icon" aria-hidden="true">ℹ️</span>
                        <span>
                            Rule yang dihapus dapat dikembalikan jika belum lebih dari 30 hari.
                            Setelah lewat 30 hari, rule akan terhapus permanen secara otomatis.
                        </span>
                    </div>
                </div>

                {/* Actions */}
                <div className="rule-delete-actions">
                    <button
                        type="button"
                        className="room-delete-cancel"
                        onClick={onClose}
                        disabled={deleting}
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        className="reject-btn rule-delete-confirm"
                        onClick={onConfirm}
                        disabled={deleting}
                        autoFocus
                    >
                        {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default RuleDeleteConfirmModal;
