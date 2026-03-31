import React, { useEffect, useMemo, useRef, useState } from 'react';
import { IconClose } from '../../shared/core';

function WebcamModal({ onCapture, onClose }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const [facingMode, setFacingMode] = useState('environment');
    const [ready, setReady] = useState(false);
    const [error, setError] = useState('');
    const [flash, setFlash] = useState(false);

    const startCamera = async (mode) => {
        // Stop previous stream
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setReady(false);
        setError('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: false,
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            // Fallback: try without facingMode constraint (desktop)
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                streamRef.current = stream;
                if (videoRef.current) videoRef.current.srcObject = stream;
            } catch {
                setError('Kamera tidak dapat diakses. Pastikan izin kamera sudah diberikan di browser.');
            }
        }
    };

    useEffect(() => {
        startCamera(facingMode);
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((t) => t.stop());
            }
        };
    }, [facingMode]);

    const flipCamera = () => {
        setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
    };

    const capture = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !ready) return;

        // Flash animation
        setFlash(true);
        setTimeout(() => setFlash(false), 300);

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');

        // Mirror for front camera
        if (facingMode === 'user') {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0);

        canvas.toBlob(
            (blob) => {
                if (!blob) return;
                const file = new File([blob], `foto-${Date.now()}.jpg`, { type: 'image/jpeg' });
                // Stop stream before calling onCapture
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach((t) => t.stop());
                    streamRef.current = null;
                }
                onCapture(file);
            },
            'image/jpeg',
            0.92,
        );
    };

    return (
        <div className="webcam-overlay" onClick={onClose}>
            <div className="webcam-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="webcam-header">
                    <button className="wcam-close-btn" onClick={onClose}><IconClose /></button>
                    <span className="wcam-title">Ambil Foto Bukti</span>
                    <button className="wcam-flip-btn" onClick={flipCamera} title="Balik kamera">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 4v6h6" /><path d="M23 20v-6h-6" />
                            <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15" />
                        </svg>
                    </button>
                </div>

                {/* Viewfinder */}
                <div className="webcam-viewfinder">
                    {error ? (
                        <div className="webcam-error">
                            <span>CAM</span>
                            <p>{error}</p>
                        </div>
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className={`webcam-video ${facingMode === 'user' ? 'mirrored' : ''}`}
                                onCanPlay={() => setReady(true)}
                            />
                            {/* Viewfinder guides */}
                            <div className="vf-corner vf-tl" />
                            <div className="vf-corner vf-tr" />
                            <div className="vf-corner vf-bl" />
                            <div className="vf-corner vf-br" />
                            {/* Flash */}
                            {flash && <div className="wcam-flash" />}
                            {!ready && (
                                <div className="webcam-loading">
                                    <span className="btn-spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff', width: 36, height: 36, borderWidth: 3 }} />
                                    <p>Memuat kamera...</p>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Capture Button */}
                <div className="webcam-footer">
                    <p className="wcam-hint">Arahkan kamera ke bukti spotting</p>
                    <button
                        className={`capture-btn ${!ready || !!error ? 'capture-btn-disabled' : ''}`}
                        onClick={capture}
                        disabled={!ready || !!error}
                    >
                        <div className="capture-ring">
                            <div className="capture-dot" />
                        </div>
                    </button>
                    <p className="wcam-hint" style={{ visibility: 'hidden' }}>placeholder</p>
                </div>
            </div>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
    );
}

export default WebcamModal;
