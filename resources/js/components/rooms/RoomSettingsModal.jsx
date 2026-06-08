import React, { useEffect, useState } from 'react';
import { IconClose, storageUrl } from '../../shared/core';

function RoomSettingsModal({
    open,
    room,
    settingsForm,
    savingSettings,
    addingAdmin,
    adminEmail,
    onClose,
    onChange,
    onAdminEmailChange,
    onSubmit,
    onAddAdmin,
}) {
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        if (open) setActiveTab('profile');
    }, [open, room?.id]);

    if (!open || !room) return null;

    const previewPhoto = settingsForm.photoPreview || (room.photo ? storageUrl(room.photo) : '');
    const profileTabActive = activeTab === 'profile';
    const adminTabActive = activeTab === 'admin';

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card room-settings-modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-header-title room-settings-title">
                        <span>Pengaturan Perusahaan</span>
                        <span className="room-settings-title-separator">›</span>
                        <span>{room.name}</span>
                    </div>
                    <button type="button" className="modal-close-btn" onClick={onClose} disabled={savingSettings || addingAdmin}>
                        <IconClose />
                    </button>
                </div>
                <div className="room-settings-tabs" role="tablist" aria-label="Pengaturan perusahaan">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={profileTabActive}
                        className={`room-settings-tab ${profileTabActive ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        Profile Perusahaan
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={adminTabActive}
                        className={`room-settings-tab ${adminTabActive ? 'active' : ''}`}
                        onClick={() => setActiveTab('admin')}
                    >
                        Manajemen Admin
                    </button>
                </div>
                {profileTabActive && (
                    <form className="spot-form" onSubmit={onSubmit}>
                        <div className="field-group">
                            <label>Gambar perusahaan</label>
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
                            <label>Nama perusahaan</label>
                            <input
                                value={settingsForm.name}
                                onChange={(event) => onChange((prev) => ({ ...prev, name: event.target.value }))}
                            />
                        </div>
                        <div className="field-group">
                            <label>Keterangan perusahaan</label>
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
                                {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan Perusahaan'}
                            </button>
                        </div>
                    </form>
                )}
                {adminTabActive && (
                    <div className="spot-form room-admin-settings">
                        <div className="field-group">
                            <label>Admin Perusahaan</label>
                            <div className="room-admin-list">
                                {(room.admins || []).map((admin) => (
                                    <div key={admin.id} className="room-admin-item">
                                        <div>
                                            <strong>{admin.name || admin.email}</strong>
                                            <small>{admin.email}</small>
                                        </div>
                                        <span className="tag">admin</span>
                                    </div>
                                ))}
                                {(!room.admins || room.admins.length === 0) && (
                                    <div className="empty-state compact">
                                        <p>Belum ada admin perusahaan yang tercatat.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        <form className="room-admin-add-form" onSubmit={onAddAdmin}>
                            <div className="field-group">
                                <label>Tambah admin dengan email user</label>
                                <input
                                    type="email"
                                    value={adminEmail}
                                    onChange={(event) => onAdminEmailChange(event.target.value)}
                                    placeholder="nama@email.com"
                                />
                            </div>
                            <button type="submit" className="verify-btn" disabled={addingAdmin}>
                                {addingAdmin ? 'Menambahkan...' : 'Tambah Admin'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}

export default RoomSettingsModal;
