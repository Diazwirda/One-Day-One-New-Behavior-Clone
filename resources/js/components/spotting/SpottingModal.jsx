import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    DEPARTMENTS,
    IconCamera,
    IconClose,
    IconGallery,
    IconSend,
    IconTrash,
    storageUrl,
} from '../../shared/core';
import WebcamModal from './WebcamModal';
import SearchableSelect from './SearchableSelect';

function SpottingModal({ api, isOpen, onClose, onSubmitted, currentUserId }) {
    const galleryInputRef = useRef(null);

    const [step, setStep] = useState(1); // 1 = photo picker, 2 = form
    const [webcamOpen, setWebcamOpen] = useState(false);
    const [rules, setRules] = useState([]);
    const [users, setUsers] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [photos, setPhotos] = useState([]);
    const [photoPreviews, setPhotoPreviews] = useState([]);
    const [form, setForm] = useState({ rule_id: '', violator_id: '', description: '' });
    const userOptions = useMemo(
        () => users.map((user) => ({ value: user.id, label: user.name })),
        [users]
    );
    const ruleOptions = useMemo(
        () => rules.map((rule) => ({ value: rule.id, label: rule.name })),
        [rules]
    );

    useEffect(() => {
        if (!isOpen) return;
        setStep(1);
        setWebcamOpen(false);
        setError('');
        setForm({ rule_id: '', violator_id: '', description: '' });
        setPhotos([]);
        setPhotoPreviews([]);
        api.get('/rules').then((res) => setRules(res.data));
        api.get('/users').then((res) => setUsers(res.data.filter((u) => u.id !== currentUserId)));
    }, [isOpen]);

    if (!isOpen) return null;

    /* — Add a single File object (from webcam or gallery) — */
    const addFile = (file) => {
        const merged = [...photos, file].slice(0, 3);
        setPhotos(merged);
        const prevURLs = merged.map((f) => URL.createObjectURL(f));
        setPhotoPreviews(prevURLs);
        setWebcamOpen(false);
        setStep(2);
    };

    /* — Add files from gallery input — */
    const addFiles = (incoming) => {
        if (!incoming || incoming.length === 0) return;
        const newFiles = Array.from(incoming);
        const merged = [...photos, ...newFiles].slice(0, 3);
        setPhotos(merged);
        const prevURLs = merged.map((f) => URL.createObjectURL(f));
        setPhotoPreviews(prevURLs);
        setStep(2);
    };

    const removePhoto = (idx) => {
        const newPhotos = photos.filter((_, i) => i !== idx);
        URL.revokeObjectURL(photoPreviews[idx]);
        const newPreviews = photoPreviews.filter((_, i) => i !== idx);
        setPhotos(newPhotos);
        setPhotoPreviews(newPreviews);
    };

    const submit = async (event) => {
        event.preventDefault();
        if (photos.length === 0) {
            setError('Foto wajib diisi sebelum kirim spotting.');
            return;
        }
        if (!form.violator_id) {
            setError('Pilih teman terlebih dahulu.');
            return;
        }
        if (!form.rule_id) {
            setError('Pilih jenis lupa terlebih dahulu.');
            return;
        }
        setError('');
        setSubmitting(true);
        try {
            const fd = new FormData();
            fd.append('rule_id', form.rule_id);
            fd.append('violator_id', form.violator_id);
            fd.append('description', form.description);
            photos.forEach((photo) => fd.append('photos[]', photo));
            await api.post('/violations', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            photoPreviews.forEach((url) => URL.revokeObjectURL(url));
            onSubmitted();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal mengirim spotting');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            {/* — Webcam Live Camera — */}
            {webcamOpen && (
                <WebcamModal
                    onCapture={(file) => addFile(file)}
                    onClose={() => setWebcamOpen(false)}
                />
            )}

            <div className="modal-overlay" onClick={onClose}>
                <div className={`modal-card ${step === 1 ? 'modal-photo-step' : ''}`} onClick={(e) => e.stopPropagation()}>

                    {/* ——— STEP 1: Photo Picker ——— */}
                    {step === 1 && (
                        <div className="photo-picker">
                            {/* Header */}
                            <div className="modal-header">
                                <button type="button" className="modal-close-btn" onClick={onClose}>
                                    <IconClose />
                                </button>
                                <span className="modal-header-title">Spot Teman Lupa</span>
                                <div style={{ width: 36 }} />
                            </div>

                            {/* Camera Icon */}
                            <div className="pp-icon-wrap">
                                <div className="pp-icon-circle">
                                    <IconCamera />
                                </div>
                            </div>

                            {/* Title & Desc */}
                            <div className="pp-text">
                                <h2>Ambil Bukti Foto</h2>
                                <p>Tangkap momen temanmu yang lupa!<br />Foto ini akan jadi bukti spotting.</p>
                            </div>

                            {/* Buttons */}
                            <div className="pp-actions">
                                <button
                                    type="button"
                                    className="pp-camera-btn"
                                    onClick={() => setWebcamOpen(true)}
                                >
                                    <IconCamera />
                                    Buka Kamera
                                </button>
                                <button
                                    type="button"
                                    className="pp-gallery-btn"
                                    onClick={() => galleryInputRef.current?.click()}
                                >
                                    <IconGallery />
                                    Pilih dari Galeri
                                </button>
                            </div>

                            {/* Rules Info */}
                            <div className="pp-rules">
                                <span className="pp-rule-item pp-red">Lupa kebiasaan: -1</span>
                                <span className="pp-rule-item pp-green">Spotting teman lupa: +1</span>
                            </div>

                            {/* Gallery input only */}
                            <input
                                ref={galleryInputRef}
                                style={{ display: 'none' }}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
                            />
                        </div>
                    )}



                    {/* ——— STEP 2: Form ——— */}
                    {step === 2 && (
                        <div className="spot-form-step">
                            {/* Header */}
                            <div className="modal-header">
                                <button type="button" className="modal-close-btn" onClick={() => setStep(1)}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
                                    </svg>
                                </button>
                                <span className="modal-header-title">Spot Teman Lupa</span>
                                <div style={{ width: 36 }} />
                            </div>

                            {/* Photo Previews */}
                            {photoPreviews.length > 0 ? (
                                <div className="photo-preview-grid">
                                    {photoPreviews.map((url, idx) => (
                                        <div key={idx} className="photo-preview-item">
                                            <img src={url} alt={`Foto ${idx + 1}`} />
                                            <button
                                                type="button"
                                                className="photo-remove-btn"
                                                onClick={() => removePhoto(idx)}
                                            >
                                                <IconTrash />
                                            </button>
                                        </div>
                                    ))}
                                    {photoPreviews.length < 3 && (
                                        <button
                                            type="button"
                                            className="photo-add-more"
                                            onClick={() => galleryInputRef.current?.click()}
                                        >
                                            <span>+</span>
                                            <small>Tambah</small>
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    className="add-photo-placeholder"
                                    onClick={() => setStep(1)}
                                >
                                    <IconCamera />
                                    <span>Tambah Bukti Foto</span>
                                </button>
                            )}

                            {/* Form */}
                            <form onSubmit={submit} className="spot-form">
                                <div className="field-group">
                                    <label>Pilih Teman</label>
                                    <SearchableSelect
                                        value={form.violator_id}
                                        options={userOptions}
                                        placeholder="Pilih teman..."
                                        searchPlaceholder="Cari nama teman..."
                                        emptyText="Nama teman tidak ditemukan."
                                        onChange={(nextValue) => setForm((prev) => ({ ...prev, violator_id: nextValue }))}
                                    />
                                </div>

                                <div className="field-group">
                                    <label>Jenis Lupa</label>
                                    <SearchableSelect
                                        value={form.rule_id}
                                        options={ruleOptions}
                                        placeholder="Pilih kebiasaan..."
                                        searchPlaceholder="Cari jenis lupa..."
                                        emptyText="Jenis lupa tidak ditemukan."
                                        onChange={(nextValue) => setForm((prev) => ({ ...prev, rule_id: nextValue }))}
                                    />
                                </div>

                                <div className="field-group">
                                    <label>Catatan (Opsional)</label>
                                    <textarea
                                        rows={3}
                                        value={form.description}
                                        placeholder="Contoh: Jam 10.15, ruang rapat"
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    />
                                </div>

                                {error && <p className="error-msg">{error}</p>}

                                <button
                                    type="submit"
                                    className="primary-btn spot-submit-btn"
                                    disabled={submitting || photos.length === 0 || !form.violator_id || !form.rule_id}
                                >
                                    {submitting ? <span className="btn-spinner" /> : (
                                        <><IconSend /> Kirim Spot! +1</>
                                    )}
                                </button>
                            </form>

                            {/* Hidden gallery input for add-more */}
                            <input
                                ref={galleryInputRef}
                                hidden
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

/* ————————————————————————————————————————————————————————————
    LEADERBOARD PAGE
———————————————————————————————————————————————————————————— */

export default SpottingModal;
