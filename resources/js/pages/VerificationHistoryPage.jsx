import React, { useEffect, useMemo, useState } from 'react';
import { PAGE_SIZE, PaginationControls, STATUS_CLASS, storageUrl } from '../shared/core';
import ImagePreviewModal from '../components/modals/ImagePreviewModal';

function VerificationHistoryPage({ api }) {
    const today = new Date();
    const defaultDate = today.toISOString().slice(0, 10);
    const defaultMonth = today.toISOString().slice(0, 7);
    const defaultYear = String(today.getFullYear());

    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [photoViewer, setPhotoViewer] = useState({ open: false, photos: [], index: 0, title: '' });

    // ── Filters ──────────────────────────────────────────────────────────
    const [statusFilter, setStatusFilter] = useState('all'); // all | verified | rejected
    const [dateMode, setDateMode] = useState('all');         // all | daily | monthly | yearly
    const [filterDate, setFilterDate] = useState(defaultDate);
    const [filterMonth, setFilterMonth] = useState(defaultMonth);
    const [filterYear, setFilterYear] = useState(defaultYear);

    const availableYears = useMemo(() => {
        const baseYear = Number(defaultYear);
        return Array.from({ length: 10 }, (_, i) => String(baseYear - i));
    }, [defaultYear]);

    // Helper: reset to page 1 whenever a filter changes
    const applyFilter = (setter, value) => {
        setter(value);
        setPage(1);
    };

    const resetFilters = () => {
        setStatusFilter('all');
        setDateMode('all');
        setFilterDate(defaultDate);
        setFilterMonth(defaultMonth);
        setFilterYear(defaultYear);
        setPage(1);
    };

    useEffect(() => {
        let active = true;
        setLoading(true);

        const params = {
            page,
            per_page: PAGE_SIZE,
            status: statusFilter,
            date_mode: dateMode,
        };
        if (dateMode === 'daily') params.date = filterDate;
        if (dateMode === 'monthly') params.month = filterMonth;
        if (dateMode === 'yearly') params.year = filterYear;

        api.get('/admin/reports/history', { params })
            .then((res) => {
                if (!active) return;

                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : [];
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setRows(items);
                setLastPage(maxPage);
                setTotal(Number(payload.total || items.length));

                if (page > maxPage) setPage(maxPage);
            })
            .finally(() => { if (active) setLoading(false); });

        return () => { active = false; };
    }, [api, page, statusFilter, dateMode, filterDate, filterMonth, filterYear]);

    const openPhotoViewer = (photos, startIndex = 0, title = 'Foto Bukti Laporan') => {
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
    const violatorNames = (report) => {
        const people = Array.isArray(report?.violators) && report.violators.length ? report.violators : [report?.violator].filter(Boolean);
        return people.map((person) => person?.name).filter(Boolean).join(', ') || '-';
    };

    return (
        <div className="page-grid">
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🗂️ Riwayat Verifikasi</h3>
                    <span className="tag">Total {total}</span>
                </div>

                <div className="filter-row verification-filter-row">
                    <select value={statusFilter} onChange={(e) => applyFilter(setStatusFilter, e.target.value)}>
                        <option value="all">Semua Status</option>
                        <option value="verified">Verified</option>
                        <option value="rejected">Reject</option>
                    </select>
                    <select value={dateMode} onChange={(e) => applyFilter(setDateMode, e.target.value)}>
                        <option value="all">Semua Tanggal</option>
                        <option value="daily">Hari</option>
                        <option value="monthly">Bulan</option>
                        <option value="yearly">Tahun</option>
                    </select>
                    <button type="button" className="vh-clear-btn" onClick={resetFilters}>
                        Reset
                    </button>
                </div>
                {dateMode === 'daily' && (
                    <div className="leaderboard-time-row single">
                        <input
                            type="date"
                            value={filterDate}
                            onChange={(e) => applyFilter(setFilterDate, e.target.value)}
                        />
                    </div>
                )}
                {dateMode === 'monthly' && (
                    <div className="leaderboard-time-row single">
                        <input
                            type="month"
                            value={filterMonth}
                            onChange={(e) => applyFilter(setFilterMonth, e.target.value)}
                        />
                    </div>
                )}
                {dateMode === 'yearly' && (
                    <div className="leaderboard-time-row single">
                        <select
                            value={filterYear}
                            onChange={(e) => applyFilter(setFilterYear, e.target.value)}
                        >
                            {availableYears.map((year) => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                )}
                {/* ── List ─────────────────────────────────────────────── */}
                <div className="history-list">
                    {loading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!loading && rows.map((report) => (
                        <div key={report.id} className="history-item">
                            <div className="history-top">
                                <strong className="history-rule">{report.rule?.name}</strong>
                                <span className={STATUS_CLASS[report.status]}>{report.status.toUpperCase()}</span>
                            </div>
                            <small className="history-meta">
                                {report.reporter?.name || '-'} {'->'} {violatorNames(report)} | Diproses {new Date(report.updated_at).toLocaleString('id-ID')}
                            </small>
                            {report.description && <p className="history-desc">{report.description}</p>}
                            {report.status === 'rejected' && report.reject_reason && (
                                <div className="reject-reason-note">
                                    <strong>Alasan reject:</strong> {report.reject_reason}
                                </div>
                            )}
                            {report.photos && report.photos.length > 0 && (
                                <div className="report-photos">
                                    {report.photos.map((p, i) => (
                                        <button
                                            type="button"
                                            key={i}
                                            className="report-thumb-btn"
                                            onClick={() => openPhotoViewer(report.photos, i, `Bukti ${report.rule?.name || 'Laporan'}`)}
                                            title={`Lihat foto ${i + 1}`}
                                        >
                                            <img src={storageUrl(p.path || p)} alt={`Bukti ${i + 1}`} className="report-thumb" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    {!loading && rows.length === 0 && (
                        <div className="empty-state">
                            <span>📁</span>
                            <p>Tidak ada data untuk filter yang dipilih</p>
                        </div>
                    )}
                </div>
                {!loading && (
                    <PaginationControls
                        page={page}
                        lastPage={lastPage}
                        onPageChange={setPage}
                    />
                )}
            </div>
            <ImagePreviewModal
                open={photoViewer.open}
                photos={photoViewer.photos}
                index={photoViewer.index}
                title={photoViewer.title}
                onClose={closePhotoViewer}
                onPrev={prevPhoto}
                onNext={nextPhoto}
            />
        </div>
    );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
    SHARED COMPONENTS
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

export default VerificationHistoryPage;
