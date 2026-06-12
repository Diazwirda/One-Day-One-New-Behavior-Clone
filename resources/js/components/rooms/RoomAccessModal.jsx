import React, { useEffect, useMemo, useState } from 'react';
import { IconClose, IconRoom } from '../../shared/core';

function RoomAccessModal({ open, mode, isAdmin, api, onClose, onRoomReady, onToast }) {
    const [joinCode, setJoinCode] = useState('');
    const [joining, setJoining] = useState(false);
    const [creating, setCreating] = useState(false);
    const [createForm, setCreateForm] = useState({
        name: '',
        description: '',
        photo: null,
        photoPreview: '',
        invite_code_type: 'generated',
        invite_code_enabled: true,
        invite_code: '',
    });

    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event) => {
            if (event.key === 'Escape' && !joining && !creating) {
                onClose?.();
            }
        };

        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open, joining, creating, onClose]);

    useEffect(() => {
        if (!open) {
            if (createForm.photoPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(createForm.photoPreview);
            }
            setJoinCode('');
            setJoining(false);
            setCreating(false);
            setCreateForm({
                name: '',
                description: '',
                photo: null,
                photoPreview: '',
                invite_code_type: 'generated',
                invite_code_enabled: true,
                invite_code: '',
            });
        }
    }, [open]);

    if (!open || !mode) return null;

    const submitJoin = async (event) => {
        event.preventDefault();
        if (joining) return;

        const code = joinCode.trim();
        if (!code) {
            onToast?.('Masukkan kode perusahaan dulu', 'error');
            return;
        }

        setJoining(true);
        try {
            const { data } = await api.post('/rooms/join', { code });
            onToast?.('Berhasil bergabung ke perusahaan');
            await onRoomReady?.(data);
            onClose?.();
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal bergabung ke perusahaan', 'error');
        } finally {
            setJoining(false);
        }
    };

    const submitCreate = async (event) => {
        event.preventDefault();
        if (creating) return;

        const payload = new FormData();
        payload.append('name', createForm.name.trim());
        payload.append('description', createForm.description.trim() || '');
        payload.append('invite_code_type', createForm.invite_code_type);
        payload.append('invite_code_enabled', createForm.invite_code_enabled ? '1' : '0');
        if (createForm.invite_code_type === 'manual') {
            payload.append('invite_code', createForm.invite_code.trim());
        }
        if (createForm.photo) {
            payload.append('photo', createForm.photo);
        }

        if (!createForm.name.trim()) {
            onToast?.('Nama perusahaan wajib diisi', 'error');
            return;
        }

        setCreating(true);
        try {
            const { data } = await api.post('/rooms', payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            onToast?.('Perusahaan berhasil dibuat');
            await onRoomReady?.(data, 'create');
            onClose?.();
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal membuat perusahaan', 'error');
        } finally {
            setCreating(false);
        }
    };

    const isJoinMode = mode === 'join';
    const title = isJoinMode ? 'Gabung Perusahaan' : 'Buat Perusahaan Baru';
    const description = isJoinMode
        ? 'Masukkan kode undangan perusahaan untuk langsung bergabung.'
        : 'Siapkan perusahaan baru, atur kode undangan, lalu masuk ke perusahaan tersebut.';

    return (
        <div className="modal-overlay" onClick={() => !joining && !creating && onClose?.()}>
            <div className="modal-card room-access-modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-header-title">{title}</div>
                    <button type="button" className="modal-close-btn" onClick={onClose} disabled={joining || creating}>
                        <IconClose />
                    </button>
                </div>
                <p className="room-access-hint">{description}</p>

                {isJoinMode ? (
                    <form className="spot-form room-access-form" onSubmit={submitJoin}>
                        <div className="field-group">
                            <label>Kode perusahaan</label>
                            <input
                                value={joinCode}
                                onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                                placeholder="Masukkan kode undangan"
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="primary-btn" disabled={joining}>
                            {joining ? 'Menghubungkan...' : 'Gabung ke Perusahaan'}
                        </button>
                    </form>
                ) : (
                    <form className="spot-form room-access-form" onSubmit={submitCreate}>
                        <div className="field-group">
                            <label>Gambar perusahaan</label>
                            <div className="room-photo-field">
                                <div className="room-photo-preview">
                                    {createForm.photoPreview ? (
                                        <img src={createForm.photoPreview} alt="Preview perusahaan" />
                                    ) : (
                                        <div className="room-photo-fallback">{createForm.name?.slice(0, 1)?.toUpperCase() || 'R'}</div>
                                    )}
                                </div>
                                <div className="room-photo-actions">
                                    <label className="room-photo-upload-btn">
                                        Pilih gambar
                                        <input
                                            type="file"
                                            accept="image/*"
                                            style={{ display: 'none' }}
                                            onChange={(event) => {
                                                const file = event.target.files?.[0] || null;
                                                setCreateForm((prev) => ({
                                                    ...prev,
                                                    photo: file,
                                                    photoPreview: file ? URL.createObjectURL(file) : '',
                                                }));
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div className="field-group">
                            <label>Nama perusahaan</label>
                            <input
                                value={createForm.name}
                                onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
                                placeholder="Contoh: Perusahaan Marketing Batch 1"
                                autoFocus
                            />
                        </div>
                        <div className="field-group">
                            <label>Keterangan perusahaan</label>
                            <textarea
                                rows="4"
                                value={createForm.description}
                                onChange={(event) => setCreateForm((prev) => ({ ...prev, description: event.target.value }))}
                                placeholder="Deskripsi singkat perusahaan"
                            />
                        </div>
                        <div className="room-form-grid room-access-grid">
                            <div className="field-group">
                                <label>Jenis kode undangan</label>
                                <select
                                    value={createForm.invite_code_type}
                                    onChange={(event) => setCreateForm((prev) => ({ ...prev, invite_code_type: event.target.value }))}
                                >
                                    <option value="generated">Generate otomatis</option>
                                    <option value="manual">Isi manual</option>
                                </select>
                            </div>
                            <div className="field-group">
                                <label>Status kode undangan</label>
                                <select
                                    value={createForm.invite_code_enabled ? '1' : '0'}
                                    onChange={(event) => setCreateForm((prev) => ({ ...prev, invite_code_enabled: event.target.value === '1' }))}
                                >
                                    <option value="1">Aktif</option>
                                    <option value="0">Nonaktif</option>
                                </select>
                            </div>
                        </div>
                        {createForm.invite_code_type === 'manual' && (
                            <div className="field-group">
                                <label>Kode manual</label>
                                <input
                                    value={createForm.invite_code}
                                    onChange={(event) => setCreateForm((prev) => ({ ...prev, invite_code: event.target.value.toUpperCase() }))}
                                    placeholder="Contoh: MKTG2026"
                                />
                            </div>
                        )}
                        <button type="submit" className="primary-btn" disabled={creating}>
                            {creating ? 'Membuat perusahaan...' : 'Buat Perusahaan & Masuk'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    DASHBOARD PAGE
———————————————————————————————————————————————————————————— */

export default RoomAccessModal;
