import React, { useEffect } from 'react';

/**
 * Confirmation popup shown before starting a tutorial.
 * Asks the user if they want to follow the tutorial for the current page.
 */
function ConfirmTutorialModal({ open, onConfirm, onSkip }) {
    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onSkip?.();
            if (e.key === 'Enter') onConfirm?.();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onConfirm, onSkip]);

    if (!open) return null;

    return (
        <div
            className="modal-overlay tutorial-confirm-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-tutorial-title"
        >
            <div
                className="modal-card tutorial-confirm-card"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Illustration */}
                <div className="tutorial-confirm-hero" aria-hidden="true">
                    <span className="tutorial-confirm-icon">🎓</span>
                </div>

                <div className="tutorial-confirm-body">
                    <h2 id="confirm-tutorial-title" className="tutorial-confirm-title">
                        Tutorial Tersedia
                    </h2>
                    <p className="tutorial-confirm-text">
                        Apakah kamu ingin mengikuti tutorial halaman ini?
                    </p>
                </div>

                <div className="tutorial-confirm-actions">
                    <button
                        type="button"
                        className="tutorial-btn tutorial-btn-secondary"
                        onClick={onSkip}
                    >
                        Tidak, lewati
                    </button>
                    <button
                        type="button"
                        className="tutorial-btn tutorial-btn-primary"
                        onClick={onConfirm}
                        autoFocus
                    >
                        Ya, mulai tutorial
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmTutorialModal;
