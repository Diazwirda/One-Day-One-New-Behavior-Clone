import React from 'react';
import { IconClose, storageUrl } from '../../shared/core';

function RoomSettingsModal({ open, room, settingsForm, savingSettings, onClose, onChange, onSubmit }) {
    if (!open || !room) return null;

    const previewPhoto = settingsForm.photoPreview || (room.photo ? storageUrl(room.photo) : '');

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card room-settings-modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-header-title">Pengaturan Room</div>
                    <button type="button" className="modal-close-btn" onClick={onClose} disabled={savingSettings}>
                        <IconClose />
                    </button>
                </div>
                <div className="room-settings-subhead">
                    <strong>{room.name}</strong>
                    <span className="tag">Admin dapat mengganti foto room di sini</span>
                </div>
                <form className="spot-form" onSubmit={onSubmit}>
                    <div className="field-group">
                        <label>Gambar room</label>
                        <div className="room-photo-field">
                            <div className="room-photo-preview">
                                {previewPhoto ? (
                                    <img src={previewPhoto} alt={room.name} />
                                ) : (
                                    <div className="room-photo-fallback">{room.name?.slice(0, 1)?.toUpperCase() || 'R'}</div>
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
                                            onChange((prev) => ({
                                                ...prev,
                                                photo: file,
                                                remove_photo: false,
                                                photoPreview: file ? URL.createObjectURL(file) : prev.photoPreview,
                                            }));
                                        }}
                                    />
                                </label>
                                {(previewPhoto || room.photo) && (
                                    <button
                                        type="button"
                                        className="room-photo-delete-btn"
                                        onClick={() => onChange((prev) => ({
                                            ...prev,
                                            photo: null,
                                            photoPreview: '',
                                            remove_photo: true,
                                        }))}
                                        disabled={savingSettings}
                                    >
                                        Hapus gambar
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="field-group">
                        <label>Nama room</label>
                        <input
                            value={settingsForm.name}
                            onChange={(event) => onChange((prev) => ({ ...prev, name: event.target.value }))}
                        />
                    </div>
                    <div className="field-group">
                        <label>Keterangan room</label>
                        <textarea
                            rows="4"
                            value={settingsForm.description}
                            onChange={(event) => onChange((prev) => ({ ...prev, description: event.target.value }))}
                        />
                    </div>
                    <div className="room-form-grid">
                        <div className="field-group">
                            <label>Status kode undangan</label>
                            <select
                                value={settingsForm.invite_code_enabled ? '1' : '0'}
                                onChange={(event) => onChange((prev) => ({ ...prev, invite_code_enabled: event.target.value === '1' }))}
                            >
                                <option value="1">Diaktifkan</option>
                                <option value="0">Dinonaktifkan</option>
                            </select>
                        </div>
                        <div className="field-group">
                            <label>Jenis kode undangan</label>
                            <select
                                value={settingsForm.invite_code_type}
                                onChange={(event) => onChange((prev) => ({ ...prev, invite_code_type: event.target.value }))}
                            >
                                <option value="generated">Generate otomatis</option>
                                <option value="manual">Isi manual</option>
                            </select>
                        </div>
                    </div>
                    {settingsForm.invite_code_type === 'manual' ? (
                        <div className="field-group">
                            <label>Kode undangan manual</label>
                            <input
                                value={settingsForm.invite_code}
                                onChange={(event) => onChange((prev) => ({ ...prev, invite_code: event.target.value.toUpperCase() }))}
                            />
                        </div>
                    ) : (
                        <div className="room-code-preview">
                            <strong>Kode aktif:</strong> {room.invite_code || '-'}
                        </div>
                    )}
                    <div className="report-actions">
                        {settingsForm.invite_code_type === 'generated' && (
                            <button
                                type="button"
                                className="reject-btn"
                                disabled={savingSettings}
                                onClick={(event) => onSubmit(event, { regenerate_invite_code: true })}
                            >
                                Generate Kode Baru
                            </button>
                        )}
                        <button type="submit" className="verify-btn" disabled={savingSettings}>
                            {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan Room'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default RoomSettingsModal;
