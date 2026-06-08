import React, { useEffect, useMemo, useRef, useState } from 'react';

const API = '/api';
const DEPARTMENTS = ['all', 'HR', 'Marketing', 'Teknologi dan Produk', 'FAT'];
const PERIODS = [
    { id: 'daily', label: 'Harian' },
    { id: 'weekly', label: 'Mingguan' },
    { id: 'monthly', label: 'Bulanan' },
    { id: 'yearly', label: 'Tahunan' },
    { id: 'all-time', label: 'All-time' },
];
const MONTH_OPTIONS = [
    { value: '1', label: 'Januari' },
    { value: '2', label: 'Februari' },
    { value: '3', label: 'Maret' },
    { value: '4', label: 'April' },
    { value: '5', label: 'Mei' },
    { value: '6', label: 'Juni' },
    { value: '7', label: 'Juli' },
    { value: '8', label: 'Agustus' },
    { value: '9', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' },
];
const HISTORY_PAGE_SIZE = 5;
const PAGE_SIZE = 10;

const STATUS_CLASS = {
    pending: 'badge pending',
    verified: 'badge verified',
    rejected: 'badge rejected',
};

/* â”€â”€â”€ Icons (inline SVG) â”€â”€â”€ */
const IconCamera = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
    </svg>
);
const IconGallery = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
    </svg>
);
const IconSend = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13" />
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
);
const IconClose = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);
function IconEye() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}
function IconEyeOff() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    );
}
const IconTrash = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v6M14 11v6" />
        <path d="M9 6V4h6v2" />
    </svg>
);
const IconHome = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
);
const IconTrophy = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 6 2 18 2 18 9" />
        <path d="M6 9a6 6 0 0 0 12 0" />
        <line x1="12" y1="15" x2="12" y2="22" />
        <line x1="8" y1="22" x2="16" y2="22" />
        <path d="M6 2H4a2 2 0 0 0-2 2v1a4 4 0 0 0 4 4h0" />
        <path d="M18 2h2a2 2 0 0 1 2 2v1a4 4 0 0 0-4 4h0" />
    </svg>
);
const IconUser = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);
const IconAdmin = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l7 3v6c0 5-3.4 8.6-7 10-3.6-1.4-7-5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
    </svg>
);
const IconHistory = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 4h18v16H3z" />
        <path d="M8 8h8" />
        <path d="M8 12h8" />
        <path d="M8 16h5" />
    </svg>
);
const IconRoom = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
        <path d="M8 5V3" />
        <path d="M16 5V3" />
        <path d="M3 10h18" />
        <path d="M8 14h3" />
    </svg>
);
const IconPlus = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 5v14" />
        <path d="M5 12h14" />
    </svg>
);
const IconMore = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="5" cy="12" r="1.8" />
        <circle cx="12" cy="12" r="1.8" />
        <circle cx="19" cy="12" r="1.8" />
    </svg>
);

function normalizeStoragePath(path) {
    if (!path) return '';

    let normalized = String(path).trim().replace(/\\/g, '/');
    normalized = normalized.replace(/^\/+/, '');
    normalized = normalized.replace(/^(?:public|storage)\//i, '');

    return normalized;
}

function storageUrl(path) {
    if (!path) return null;

    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    const normalized = normalizeStoragePath(path);
    if (!normalized) return null;

    return `/api/media?path=${encodeURIComponent(normalized)}`;
}

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}

function buildPaginationItems(currentPage, totalPages) {
    const safeTotal = Math.max(1, Number(totalPages) || 1);
    const safeCurrent = Math.min(Math.max(1, Number(currentPage) || 1), safeTotal);

    const pages = new Set([1, safeTotal]);
    for (let page = safeCurrent - 1; page <= safeCurrent + 1; page += 1) {
        if (page > 1 && page < safeTotal) {
            pages.add(page);
        }
    }

    const sortedPages = [...pages].sort((a, b) => a - b);
    const items = [];
    let prev = null;

    sortedPages.forEach((page) => {
        if (prev !== null && page - prev > 1) {
            items.push(`ellipsis-${prev}-${page}`);
        }
        items.push(page);
        prev = page;
    });

    return items;
}

function toLocalDateInputValue(value) {
    if (!value) return '';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function PaginationControls({ page, lastPage, onPageChange }) {
    if (lastPage <= 1) return null;

    const items = buildPaginationItems(page, lastPage);

    return (
        <div className="history-pagination">
            <button
                type="button"
                className="history-page-btn"
                onClick={() => onPageChange(Math.max(page - 1, 1))}
                disabled={page === 1}
                aria-label="Halaman sebelumnya"
            >
                {'<'}
            </button>
            {items.map((item) => {
                if (typeof item !== 'number') {
                    return (
                        <span key={item} className="history-page-ellipsis">
                            ...
                        </span>
                    );
                }

                return (
                    <button
                        type="button"
                        key={item}
                        className={`history-page-btn ${item === page ? 'active' : ''}`}
                        onClick={() => onPageChange(item)}
                    >
                        {item}
                    </button>
                );
            })}
            <button
                type="button"
                className="history-page-btn"
                onClick={() => onPageChange(Math.min(page + 1, lastPage))}
                disabled={page === lastPage}
                aria-label="Halaman berikutnya"
            >
                {'>'}
            </button>
        </div>
    );
}

function RejectReasonModal({
    open,
    report,
    reason,
    onReasonChange,
    onClose,
    onSubmit,
    submitting = false,
}) {
    if (!open || !report) return null;

    const violators = Array.isArray(report?.violators) && report.violators.length ? report.violators : [report?.violator].filter(Boolean);
    const violatorNames = violators.map((person) => person?.name).filter(Boolean).join(', ') || '-';

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card reject-reason-modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-header-title">Alasan Reject Laporan</div>
                    <button type="button" className="modal-close-btn" onClick={onClose} disabled={submitting}>
                        <IconClose />
                    </button>
                </div>
                <div className="reject-reason-body">
                    <div className="reject-reason-summary">
                        <strong>{report.rule?.name || 'Laporan'}</strong>
                        <small>
                            {report.reporter?.name || '-'} {'->'} {violatorNames}
                        </small>
                    </div>
                    <div className="field-group">
                        <label htmlFor="reject-reason-input">Keterangan reject</label>
                        <textarea
                            id="reject-reason-input"
                            rows="5"
                            value={reason}
                            onChange={(event) => onReasonChange(event.target.value)}
                            placeholder="Tulis alasan kenapa laporan ini ditolak"
                            disabled={submitting}
                        />
                    </div>
                    <div className="report-actions reject-reason-actions">
                        <button type="button" className="reject-btn" onClick={onClose} disabled={submitting}>
                            Batal
                        </button>
                        <button type="button" className="verify-btn" onClick={onSubmit} disabled={submitting}>
                            {submitting ? 'Memproses...' : 'Simpan & Reject'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Avatar({ user, size = 42 }) {
    return (
        <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }}>
            {user?.photo ? <img src={storageUrl(user.photo)} alt={user.name} /> : <span>{initials(user?.name)}</span>}
        </div>
    );
}

function useCounter(target) {
    const [value, setValue] = useState(0);

    useEffect(() => {
        const numericTarget = Number(target);
        if (!Number.isFinite(numericTarget)) {
            setValue(0);
            return undefined;
        }

        let rafId = null;
        const start = performance.now();
        const from = Number.isFinite(value) ? value : 0;
        const duration = 700;

        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(from + (numericTarget - from) * ease));
            if (progress < 1) rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [target]);

    return value;
}

function parseRoomRoute(pathname) {
    const match = pathname.match(/^\/room\/(\d+)\/([^/]+)\/?$/);
    if (!match) return null;

    return {
        roomId: Number(match[1]),
        section: match[2],
    };
}

function buildRoomPath(roomId, section = 'dashboard') {
    return `/room/${roomId}/${section}`;
}

function LoadingScreen() {
    return (
        <div className="auth-shell">
            <div className="auth-bg-circle auth-bg-1" />
            <div className="auth-bg-circle auth-bg-2" />
            <div className="auth-card">
                <h2 className="auth-title">Memuat aplikasi...</h2>
                <p className="auth-sub">Menyiapkan sesi dan daftar perusahaan Anda.</p>
                <div className="skeleton h64" />
            </div>
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    APP ROOT
———————————————————————————————————————————————————————————— */

export {
    API,
    DEPARTMENTS,
    PERIODS,
    MONTH_OPTIONS,
    HISTORY_PAGE_SIZE,
    PAGE_SIZE,
    STATUS_CLASS,
    IconCamera,
    IconGallery,
    IconSend,
    IconClose,
    IconEye,
    IconEyeOff,
    IconTrash,
    IconHome,
    IconTrophy,
    IconUser,
    IconAdmin,
    IconHistory,
    IconRoom,
    IconPlus,
    IconMore,
    normalizeStoragePath,
    storageUrl,
    initials,
    buildPaginationItems,
    toLocalDateInputValue,
    PaginationControls,
    RejectReasonModal,
    Avatar,
    useCounter,
    parseRoomRoute,
    buildRoomPath,
    LoadingScreen,
};
