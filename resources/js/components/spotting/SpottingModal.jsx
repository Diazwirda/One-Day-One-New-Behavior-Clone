import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    IconCamera,
    IconClose,
    IconGallery,
    IconSend,
    IconTrash,
} from '../../shared/core';
import WebcamModal from './WebcamModal';
import SearchableSelect from './SearchableSelect';

const MAX_PHOTO_COUNT = 3;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_CANVAS_DIMENSION = 2200;
const MIN_CANVAS_DIMENSION = 1280;
const START_QUALITY = 0.9;
const MIN_QUALITY = 0.55;
const QUALITY_STEP = 0.08;
const RESIZE_STEP = 0.85;

function fitImageSize(width, height, maxDimension) {
    const longestSide = Math.max(width, height);

    if (longestSide <= maxDimension) {
        return { width, height };
    }

    const ratio = maxDimension / longestSide;

    return {
        width: Math.max(1, Math.round(width * ratio)),
        height: Math.max(1, Math.round(height * ratio)),
    };
}

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const objectUrl = URL.createObjectURL(file);

        image.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(image);
        };

        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Foto tidak bisa diproses.'));
        };

        image.src = objectUrl;
    });
}

function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                reject(new Error('Gagal mengompres foto.'));
                return;
            }

            resolve(blob);
        }, type, quality);
    });
}

function buildCompressedFileName(fileName, mimeType) {
    const cleanName = fileName.replace(/\.[^.]+$/, '');
    const extension = mimeType === 'image/webp' ? 'webp' : 'jpg';

    return `${cleanName}-compressed.${extension}`;
}

async function compressImageIfNeeded(file) {
    if (file.size <= MAX_UPLOAD_BYTES) {
        return file;
    }

    const image = await loadImage(file);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { alpha: false });

    if (!context) {
        throw new Error('Browser tidak mendukung kompres foto.');
    }

    const outputType = file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    let dimensions = fitImageSize(image.width, image.height, MAX_CANVAS_DIMENSION);
    let quality = START_QUALITY;
    let blob = null;

    while (true) {
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        blob = await canvasToBlob(canvas, outputType, quality);

        if (blob.size <= MAX_UPLOAD_BYTES) {
            break;
        }

        if (quality > MIN_QUALITY) {
            quality = Math.max(MIN_QUALITY, quality - QUALITY_STEP);
            continue;
        }

        const longestSide = Math.max(dimensions.width, dimensions.height);
        if (longestSide <= MIN_CANVAS_DIMENSION) {
            break;
        }

        dimensions = fitImageSize(
            Math.max(1, Math.round(dimensions.width * RESIZE_STEP)),
            Math.max(1, Math.round(dimensions.height * RESIZE_STEP)),
            Math.max(MIN_CANVAS_DIMENSION, Math.round(longestSide * RESIZE_STEP))
        );
    }

    if (!blob || blob.size > MAX_UPLOAD_BYTES) {
        throw new Error('Foto terlalu besar dan gagal dikompres ke bawah 5 MB.');
    }

    return new File([blob], buildCompressedFileName(file.name, blob.type), {
        type: blob.type,
        lastModified: Date.now(),
    });
}

function extractErrorMessage(err) {
    const validationErrors = err?.response?.data?.errors;
    if (validationErrors && typeof validationErrors === 'object') {
        const firstMessage = Object.values(validationErrors).flat().find(Boolean);
        if (firstMessage) {
            return firstMessage;
        }
    }

    return err?.response?.data?.message || err?.message || 'Gagal mengirim spotting';
}

function MultiUserChoice({ value, options, onChange }) {
    const [query, setQuery] = useState('');
    const selectedIds = useMemo(() => value.map((item) => String(item)), [value]);
    const selectedOptionIds = useMemo(() => new Set(selectedIds), [selectedIds]);
    const selectedCount = selectedIds.length;
    const filteredOptions = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        const visibleOptions = keyword
            ? options.filter((option) => String(option.label).toLowerCase().includes(keyword))
            : options;

        return visibleOptions
            .map((option, index) => ({ option, index }))
            .sort((first, second) => {
                const firstSelected = selectedOptionIds.has(String(first.option.value));
                const secondSelected = selectedOptionIds.has(String(second.option.value));

                if (firstSelected !== secondSelected) {
                    return firstSelected ? -1 : 1;
                }

                return first.index - second.index;
            })
            .map(({ option }) => option);
    }, [options, query, selectedOptionIds]);

    const toggleUser = (nextValue) => {
        const id = String(nextValue);
        if (selectedIds.includes(id)) {
            onChange(selectedIds.filter((item) => item !== id));
            return;
        }

        onChange([...selectedIds, id]);
    };

    return (
        <div className="multi-user-choice">
            <div className="multi-user-choice-head">
                <span>{selectedCount ? `${selectedCount} teman dipilih` : 'Belum ada teman dipilih'}</span>
                {selectedCount > 0 && (
                    <button type="button" onClick={() => onChange([])}>
                        Bersihkan
                    </button>
                )}
            </div>
            <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama teman..."
            />
            <div className="multi-user-choice-list">
                {filteredOptions.length === 0 ? (
                    <p className="search-select-empty">Nama teman tidak ditemukan.</p>
                ) : (
                    filteredOptions.map((option) => {
                        const checked = selectedIds.includes(String(option.value));

                        return (
                            <label key={option.value} className={`multi-user-choice-item ${checked ? 'active' : ''}`}>
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleUser(option.value)}
                                />
                                <span>{option.label}</span>
                            </label>
                        );
                    })
                )}
            </div>
        </div>
    );
}

function SpottingModal({ api, isOpen, onClose, onSubmitted, currentUserId }) {
    const galleryInputRef = useRef(null);

    const [step, setStep] = useState(1);
    const [webcamOpen, setWebcamOpen] = useState(false);
    const [rules, setRules] = useState([]);
    const [users, setUsers] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [processingPhotos, setProcessingPhotos] = useState(false);
    const [error, setError] = useState('');
    const [photos, setPhotos] = useState([]);
    const [photoPreviews, setPhotoPreviews] = useState([]);
    const [form, setForm] = useState({ rule_id: '', violator_ids: [], description: '' });

    const userOptions = useMemo(
        () => users.map((user) => ({ value: user.id, label: user.name })),
        [users]
    );
    const ruleOptions = useMemo(
        () => rules.map((rule) => ({ value: rule.id, label: rule.name })),
        [rules]
    );

    const updatePhotos = (nextPhotos) => {
        setPhotoPreviews((currentPreviews) => {
            currentPreviews.forEach((url) => URL.revokeObjectURL(url));
            return nextPhotos.map((photo) => URL.createObjectURL(photo));
        });
        setPhotos(nextPhotos);
    };

    const resetModal = () => {
        setStep(1);
        setWebcamOpen(false);
        setProcessingPhotos(false);
        setError('');
        setForm({ rule_id: '', violator_ids: [], description: '' });
        updatePhotos([]);
    };

    useEffect(() => {
        if (!isOpen) return;

        resetModal();
        api.get('/rules').then((res) => setRules(res.data));
        api.get('/users').then((res) => setUsers(res.data.filter((user) => user.id !== currentUserId)));
    }, [isOpen, currentUserId]);

    useEffect(() => () => {
        photoPreviews.forEach((url) => URL.revokeObjectURL(url));
    }, [photoPreviews]);

    if (!isOpen) return null;

    const prepareFiles = async (incoming) => {
        const selectedFiles = Array.from(incoming || []).slice(0, MAX_PHOTO_COUNT);
        if (selectedFiles.length === 0) {
            return [];
        }

        setProcessingPhotos(true);
        setError('');

        try {
            return await Promise.all(selectedFiles.map((file) => compressImageIfNeeded(file)));
        } finally {
            setProcessingPhotos(false);
        }
    };

    const addFile = async (file) => {
        try {
            const [preparedFile] = await prepareFiles([file]);
            if (!preparedFile) return;

            updatePhotos([...photos, preparedFile].slice(0, MAX_PHOTO_COUNT));
            setWebcamOpen(false);
            setStep(2);
        } catch (err) {
            setError(extractErrorMessage(err));
        }
    };

    const addFiles = async (incoming) => {
        if (!incoming || incoming.length === 0) return;

        try {
            const remainingSlots = Math.max(MAX_PHOTO_COUNT - photos.length, 0);
            const preparedFiles = await prepareFiles(Array.from(incoming).slice(0, remainingSlots));
            updatePhotos([...photos, ...preparedFiles].slice(0, MAX_PHOTO_COUNT));
            setStep(2);
        } catch (err) {
            setError(extractErrorMessage(err));
        }
    };

    const removePhoto = (idx) => {
        updatePhotos(photos.filter((_, index) => index !== idx));
    };

    const closeModal = () => {
        resetModal();
        onClose();
    };

    const submit = async (event) => {
        event.preventDefault();

        if (processingPhotos) {
            setError('Foto masih diproses. Tunggu sebentar lalu coba lagi.');
            return;
        }

        if (photos.length === 0) {
            setError('Foto wajib diisi sebelum kirim spotting.');
            return;
        }

        if (form.violator_ids.length === 0) {
            setError('Pilih minimal satu teman terlebih dahulu.');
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
            form.violator_ids.forEach((id) => fd.append('violator_ids[]', id));
            fd.append('description', form.description);
            photos.forEach((photo) => fd.append('photos[]', photo));

            await api.post('/violations', fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            onSubmitted();
            closeModal();
        } catch (err) {
            setError(extractErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            {webcamOpen && (
                <WebcamModal
                    onCapture={(file) => addFile(file)}
                    onClose={() => setWebcamOpen(false)}
                />
            )}

            <div className="modal-overlay" onClick={closeModal}>
                <div className={`modal-card ${step === 1 ? 'modal-photo-step' : ''}`} onClick={(event) => event.stopPropagation()}>
                    {step === 1 && (
                        <div className="photo-picker">
                            <div className="modal-header">
                                <button type="button" className="modal-close-btn" onClick={closeModal}>
                                    <IconClose />
                                </button>
                                <span className="modal-header-title">Spot Teman Lupa</span>
                                <div style={{ width: 36 }} />
                            </div>

                            <div className="pp-icon-wrap">
                                <div className="pp-icon-circle">
                                    <IconCamera />
                                </div>
                            </div>

                            <div className="pp-text">
                                <h2>Ambil Bukti Foto</h2>
                                <p>Tangkap momen temanmu yang lupa!<br />Foto ini akan jadi bukti spotting.</p>
                            </div>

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

                            <p className="photo-upload-hint photo-upload-hint-intro">
                                Maksimal 5 MB per foto. File yang lebih besar akan dikompres otomatis sebelum upload.
                            </p>

                            <div className="pp-rules">
                                <span className="pp-rule-item pp-red">Lupa kebiasaan: -1</span>
                                <span className="pp-rule-item pp-green">Spotting teman lupa: +1</span>
                            </div>

                            <input
                                ref={galleryInputRef}
                                style={{ display: 'none' }}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(event) => {
                                    addFiles(event.target.files);
                                    event.target.value = '';
                                }}
                            />
                        </div>
                    )}

                    {step === 2 && (
                        <div className="spot-form-step">
                            <div className="modal-header">
                                <button type="button" className="modal-close-btn" onClick={() => setStep(1)}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="19" y1="12" x2="5" y2="12" />
                                        <polyline points="12 19 5 12 12 5" />
                                    </svg>
                                </button>
                                <span className="modal-header-title">Spot Teman Lupa</span>
                                <div style={{ width: 36 }} />
                            </div>

                            <div className="photo-preview-section">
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
                                        {photoPreviews.length < MAX_PHOTO_COUNT && (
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
                                <p className="photo-upload-hint">
                                    Maksimal 5 MB per foto. File yang lebih besar akan dikompres otomatis sebelum upload.
                                </p>
                            </div>

                            <form onSubmit={submit} className="spot-form">
                                <div className="field-group">
                                    <label>Pilih Teman yang Tidak Mengaku</label>
                                    <MultiUserChoice
                                        value={form.violator_ids}
                                        options={userOptions}
                                        onChange={(nextValue) => setForm((prev) => ({ ...prev, violator_ids: nextValue }))}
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
                                        onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                                    />
                                </div>

                                {error && <p className="error-msg">{error}</p>}

                                <button
                                    type="submit"
                                    className="primary-btn spot-submit-btn"
                                    disabled={processingPhotos || submitting || photos.length === 0 || form.violator_ids.length === 0 || !form.rule_id}
                                >
                                    {processingPhotos || submitting ? <span className="btn-spinner" /> : (
                                        <><IconSend /> Kirim Spot! +1</>
                                    )}
                                </button>
                            </form>

                            <input
                                ref={galleryInputRef}
                                hidden
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(event) => {
                                    addFiles(event.target.files);
                                    event.target.value = '';
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default SpottingModal;
