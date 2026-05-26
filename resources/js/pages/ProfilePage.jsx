import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Avatar,
    DEPARTMENTS,
    HISTORY_PAGE_SIZE,
    IconCamera,
    IconTrash,
    initials,
    MONTH_OPTIONS,
    STATUS_CLASS,
    storageUrl,
    toLocalDateInputValue,
} from '../shared/core';
import StatCard from '../components/common/StatCard';
import ImagePreviewModal from '../components/modals/ImagePreviewModal';
import AvatarSpotlightModal from '../components/modals/AvatarSpotlightModal';

function ProfilePage({ api, onUserUpdate, onToast }) {
    const [data, setData] = useState(null);
    const [form, setForm] = useState({ name: '', age: '', department: '', position: '' });
    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoDeleting, setPhotoDeleting] = useState(false);
    const [avatarSpotlightOpen, setAvatarSpotlightOpen] = useState(false);
    const [photoViewer, setPhotoViewer] = useState({ open: false, photos: [], index: 0, title: '' });
    const [historyPage, setHistoryPage] = useState(1);
    const [historyStatusFilter, setHistoryStatusFilter] = useState('all');
    const [historyDateMode, setHistoryDateMode] = useState('yearly');
    const [historyDateValue, setHistoryDateValue] = useState(() => toLocalDateInputValue(new Date()));
    const [historyMonthValue, setHistoryMonthValue] = useState(() => toLocalDateInputValue(new Date()).slice(0, 7));
    const [historyYearValue, setHistoryYearValue] = useState(() => String(new Date().getFullYear()));
    const historyItems = useMemo(() => (Array.isArray(data?.history) ? data.history : []), [data?.history]);
    const historyYearOptions = useMemo(() => {
        const years = new Set([String(new Date().getFullYear())]);
        historyItems.forEach((item) => {
            const dateText = toLocalDateInputValue(item?.incident_at);
            if (dateText) years.add(dateText.slice(0, 4));
        });
        return [...years].sort((a, b) => Number(b) - Number(a));
    }, [historyItems]);
    const filteredHistoryItems = useMemo(() => {
        let items = historyItems;

        if (historyStatusFilter !== 'all') {
            items = items.filter((item) => String(item?.status || '').toLowerCase() === historyStatusFilter);
        }

        if (historyDateMode === 'daily') {
            items = items.filter((item) => toLocalDateInputValue(item?.incident_at) === historyDateValue);
        }
        if (historyDateMode === 'monthly') {
            items = items.filter((item) => toLocalDateInputValue(item?.incident_at).slice(0, 7) === historyMonthValue);
        }
        if (historyDateMode === 'yearly') {
            items = items.filter((item) => toLocalDateInputValue(item?.incident_at).slice(0, 4) === historyYearValue);
        }

        return items;
    }, [historyItems, historyStatusFilter, historyDateMode, historyDateValue, historyMonthValue, historyYearValue]);
    const historyTotalPages = Math.max(1, Math.ceil(filteredHistoryItems.length / HISTORY_PAGE_SIZE));
    const currentHistoryPage = Math.min(historyPage, historyTotalPages);
    const historyStart = (currentHistoryPage - 1) * HISTORY_PAGE_SIZE;
    const pagedHistory = filteredHistoryItems.slice(historyStart, historyStart + HISTORY_PAGE_SIZE);

    const load = () => {
        api.get('/profile').then((res) => {
            setData(res.data);
            setForm({
                name: res.data.profile.name || '',
                age: res.data.profile.age || '',
                department: res.data.profile.department || '',
                position: res.data.profile.position || '',
            });
        });
    };

    useEffect(load, []);
    useEffect(() => {
        setHistoryPage((prev) => Math.min(prev, historyTotalPages));
    }, [historyTotalPages]);
    useEffect(() => {
        setHistoryPage(1);
    }, [historyStatusFilter, historyDateMode, historyDateValue, historyMonthValue, historyYearValue]);

    const saveProfile = async (event) => {
        event.preventDefault();
        const payload = {
            ...form,
            age: form.age === '' ? null : Number(form.age),
            department: form.department || null,
        };
        const { data: profile } = await api.put('/profile', payload);
        onUserUpdate(profile);
        onToast('Profil berhasil diperbarui');
        load();
    };

    const uploadPhoto = async (event) => {
        const input = event.target;
        const file = event.target.files?.[0];
        if (!file) return;

        if (photoPreview) {
            URL.revokeObjectURL(photoPreview);
        }

        const preview = URL.createObjectURL(file);
        setPhotoPreview(preview);

        const fd = new FormData();
        fd.append('photo', file);

        try {
            const { data: profile } = await api.post('/profile/photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            onUserUpdate(profile);
            onToast('Foto profil diperbarui');
            load();
        } catch (err) {
            URL.revokeObjectURL(preview);
            setPhotoPreview(null);
            onToast(err.response?.data?.message || 'Gagal mengunggah foto profil', 'error');
        } finally {
            input.value = '';
        }
    };

    const deletePhoto = async () => {
        if (photoDeleting) return;

        setPhotoDeleting(true);
        try {
            const { data: profile } = await api.delete('/profile/photo');
            onUserUpdate(profile);

            if (photoPreview) {
                URL.revokeObjectURL(photoPreview);
            }
            setPhotoPreview(null);

            onToast('Foto profil berhasil dihapus');
            load();
        } catch (err) {
            onToast(err.response?.data?.message || 'Gagal menghapus foto profil', 'error');
        } finally {
            setPhotoDeleting(false);
        }
    };

    const openPhotoViewer = (photos, startIndex = 0, title = 'Foto Riwayat Spotting') => {
        const items = (photos || [])
            .map((photo) => storageUrl(photo?.path || photo))
            .filter(Boolean);
        if (!items.length) return;
        setPhotoViewer({
            open: true,
            photos: items,
            index: Math.max(0, Math.min(startIndex, items.length - 1)),
            title,
        });
    };

    const closePhotoViewer = () => setPhotoViewer((prev) => ({ ...prev, open: false }));
    const prevPhoto = () => setPhotoViewer((prev) => ({ ...prev, index: Math.max(prev.index - 1, 0) }));
    const nextPhoto = () => setPhotoViewer((prev) => ({ ...prev, index: Math.min(prev.index + 1, prev.photos.length - 1) }));
    const violatorNames = (record) => {
        const people = Array.isArray(record?.violators) && record.violators.length ? record.violators : [record?.violator].filter(Boolean);
        return people.map((person) => person?.name).filter(Boolean).join(', ') || '-';
    };

    if (!data) return (
        <div className="page-grid">
            <div className="skeleton h200" />
            <div className="skeleton h300" />
        </div>
    );

    const profilePhotoUrl = photoPreview || storageUrl(data.profile.photo);
    const isProfileAdmin = data.profile?.role === 'admin';

    return (
        <div className="page-grid profile-grid">
            {/* Profile Summary */}
            <div className="card profile-summary-card">
                <div className="profile-avatar-wrap">
                    <button
                        type="button"
                        className="profile-avatar-trigger"
                        onClick={() => setAvatarSpotlightOpen(true)}
                        aria-label={`Lihat detail foto ${data.profile.name}`}
                    >
                        <div className="profile-avatar-ring">
                            {profilePhotoUrl ? (
                                <img src={profilePhotoUrl} alt={data.profile.name} className="profile-avatar-img" />
                            ) : (
                                <div className="profile-avatar-initials">{initials(data.profile.name)}</div>
                            )}
                        </div>
                    </button>
                    <label className="photo-upload-btn" title="Ganti foto">
                        <IconCamera />
                        <input type="file" accept="image/*" onChange={uploadPhoto} style={{ display: 'none' }} />
                    </label>
                    {profilePhotoUrl && (
                        <button
                            type="button"
                            className="photo-delete-btn"
                            title="Hapus foto"
                            onClick={deletePhoto}
                            disabled={photoDeleting}
                        >
                            <IconTrash />
                        </button>
                    )}
                </div>
                <h3 className="profile-name">{data.profile.name}</h3>
                <p className="profile-dept">{data.profile.department || 'No department'}</p>
            </div>

            {/* Edit Form */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">✏️ Edit Profil</h3>
                </div>
                <form onSubmit={saveProfile} className="spot-form">
                    <div className="field-group">
                        <label>Nama Lengkap</label>
                        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap" />
                    </div>
                    <div className="field-group">
                        <label>Umur</label>
                        <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="Umur" />
                    </div>
                    <div className="field-group">
                        <label>Departemen</label>
                        <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                            <option value="">Pilih departemen</option>
                            {DEPARTMENTS.filter((dep) => dep !== 'all').map((dep) => (
                                <option key={dep} value={dep}>{dep}</option>
                            ))}
                        </select>
                    </div>
                    <div className="field-group">
                        <label>Jabatan</label>
                        <input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="Jabatan" />
                    </div>
                    <button type="submit" className="primary-btn">Simpan Profil</button>
                </form>
            </div>

            {!isProfileAdmin && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">📋 Riwayat Spotting</h3>
                    </div>
                    <div className="history-filter-row">
                        <select value={historyStatusFilter} onChange={(e) => setHistoryStatusFilter(e.target.value)}>
                            <option value="all">Semua Status</option>
                            <option value="verified">Verified</option>
                            <option value="pending">Pending</option>
                            <option value="rejected">Rejected</option>
                        </select>
                        <select value={historyDateMode} onChange={(e) => setHistoryDateMode(e.target.value)}>
                            <option value="all">Semua Tanggal</option>
                            <option value="daily">Harian</option>
                            <option value="monthly">Bulanan</option>
                            <option value="yearly">Tahunan</option>
                        </select>
                        {historyDateMode === 'daily' && (
                            <input
                                type="date"
                                value={historyDateValue}
                                onChange={(e) => setHistoryDateValue(e.target.value)}
                            />
                        )}
                        {historyDateMode === 'monthly' && (
                            <input
                                type="month"
                                value={historyMonthValue}
                                onChange={(e) => setHistoryMonthValue(e.target.value)}
                            />
                        )}
                        {historyDateMode === 'yearly' && (
                            <select value={historyYearValue} onChange={(e) => setHistoryYearValue(e.target.value)}>
                                {historyYearOptions.map((year) => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        )}
                    </div>
                    <div className="history-list">
                        {pagedHistory.map((record) => {
                            const statusKey = String(record.status || '').toLowerCase();
                            return (
                                <div key={record.id} className="history-item">
                                    <div className="history-top">
                                        <strong className="history-rule">{record.rule?.name}</strong>
                                        <span className={STATUS_CLASS[statusKey] || 'badge'}>{statusKey ? statusKey.toUpperCase() : '-'}</span>
                                    </div>
                                    <small className="history-meta">
                                        {violatorNames(record)} - {new Date(record.incident_at).toLocaleString()}
                                    </small>
                                    {record.description && <p className="history-desc">{record.description}</p>}
                                    {statusKey === 'rejected' && record.reject_reason && (
                                        <div className="reject-reason-note">
                                            <strong>Alasan reject:</strong> {record.reject_reason}
                                        </div>
                                    )}
                                    {record.photos && record.photos.length > 0 && (
                                        <div className="report-photos">
                                            {record.photos.map((p, i) => (
                                                <button
                                                    type="button"
                                                    key={i}
                                                    className="report-thumb-btn"
                                                    onClick={() => openPhotoViewer(record.photos, i, `Bukti ${record.rule?.name || 'Riwayat Spotting'}`)}
                                                    title={`Lihat foto ${i + 1}`}
                                                >
                                                    <img src={storageUrl(p.path || p)} alt={`Bukti ${i + 1}`} className="report-thumb" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {filteredHistoryItems.length === 0 && (
                            <div className="empty-state">
                                <span>🗂️</span>
                                <p>{historyItems.length === 0 ? 'Belum ada riwayat spotting' : 'Tidak ada data pada filter yang dipilih'}</p>
                            </div>
                        )}
                    </div>
                    {filteredHistoryItems.length > HISTORY_PAGE_SIZE && (
                        <div className="history-pagination">
                            <button
                                type="button"
                                className="history-page-btn"
                                onClick={() => setHistoryPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentHistoryPage === 1}
                                aria-label="Halaman sebelumnya"
                            >
                                {'<'}
                            </button>
                            {Array.from({ length: historyTotalPages }, (_, index) => {
                                const page = index + 1;
                                return (
                                    <button
                                        type="button"
                                        key={page}
                                        className={`history-page-btn ${page === currentHistoryPage ? 'active' : ''}`}
                                        onClick={() => setHistoryPage(page)}
                                    >
                                        {page}
                                    </button>
                                );
                            })}
                            <button
                                type="button"
                                className="history-page-btn"
                                onClick={() => setHistoryPage((prev) => Math.min(prev + 1, historyTotalPages))}
                                disabled={currentHistoryPage === historyTotalPages}
                                aria-label="Halaman berikutnya"
                            >
                                {'>'}
                            </button>
                        </div>
                    )}
                </div>
            )}

            <ImagePreviewModal
                open={photoViewer.open}
                photos={photoViewer.photos}
                index={photoViewer.index}
                title={photoViewer.title}
                onClose={closePhotoViewer}
                onPrev={prevPhoto}
                onNext={nextPhoto}
            />
            <AvatarSpotlightModal
                open={avatarSpotlightOpen}
                user={{
                    ...data.profile,
                    photo_url: profilePhotoUrl || null,
                }}
                onClose={() => setAvatarSpotlightOpen(false)}
            />
        </div>
    );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
    ADMIN PAGE
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

export default ProfilePage;
