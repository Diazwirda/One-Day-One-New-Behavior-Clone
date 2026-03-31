import React, { useEffect } from 'react';
import { IconClose } from '../../shared/core';

function ImagePreviewModal({ open, photos = [], index = 0, title = 'Preview Gambar', onClose, onPrev, onNext }) {
    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose?.();
            if (event.key === 'ArrowLeft') onPrev?.();
            if (event.key === 'ArrowRight') onNext?.();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose, onPrev, onNext]);

    if (!open || photos.length === 0) return null;

    const safeIndex = Math.max(0, Math.min(index, photos.length - 1));

    return (
        <div className="image-preview-overlay" onClick={onClose}>
            <div className="image-preview-modal" onClick={(event) => event.stopPropagation()}>
                <div className="image-preview-header">
                    <strong>{title}</strong>
                    <button type="button" className="image-preview-close" onClick={onClose} aria-label="Tutup preview gambar">
                        <IconClose />
                    </button>
                </div>
                <div className="image-preview-stage">
                    <div
                        key={`bg-${safeIndex}`}
                        className="image-preview-bg"
                        style={{ backgroundImage: `url(${photos[safeIndex]})` }}
                        aria-hidden="true"
                    />
                    <figure className="image-preview-frame">
                        <img
                            key={`photo-${safeIndex}`}
                            className="image-preview-photo"
                            src={photos[safeIndex]}
                            alt={`Foto bukti ${safeIndex + 1}`}
                        />
                    </figure>
                </div>
                <div className="image-preview-footer">
                    <button type="button" className="image-preview-nav" onClick={onPrev} disabled={safeIndex <= 0}>
                        Sebelumnya
                    </button>
                    <span>{safeIndex + 1} / {photos.length}</span>
                    <button type="button" className="image-preview-nav" onClick={onNext} disabled={safeIndex >= photos.length - 1}>
                        Berikutnya
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ImagePreviewModal;
