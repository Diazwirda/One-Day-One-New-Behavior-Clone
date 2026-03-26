﻿import './bootstrap';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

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
                            {report.reporter?.name || '-'} {'->'} {report.violator?.name || '-'}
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
                <p className="auth-sub">Menyiapkan sesi dan daftar room Anda.</p>
                <div className="skeleton h64" />
            </div>
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    APP ROOT
———————————————————————————————————————————————————————————— */
function App() {
    return (
        <BrowserRouter>
            <AppShell />
        </BrowserRouter>
    );
}

function AppShell() {
    const location = useLocation();
    const navigate = useNavigate();
    const roomRoute = useMemo(() => parseRoomRoute(location.pathname), [location.pathname]);
    const [token, setToken] = useState(localStorage.getItem('odor_token'));
    const [user, setUser] = useState(null);
    const [rooms, setRooms] = useState([]);
    const [roomsLoading, setRoomsLoading] = useState(false);
    const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem('odor_token')));
    const [activeRoomId, setActiveRoomId] = useState(() => Number(localStorage.getItem('odor_room_id')) || null);
    const [tab, setTab] = useState('dashboard');
    const [inRoomExperience, setInRoomExperience] = useState(false);
    const [toast, setToast] = useState({ msg: '', type: 'success' });
    const [spottingOpen, setSpottingOpen] = useState(false);
    const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
    const [roomActionOpen, setRoomActionOpen] = useState(false);
    const [roomActionModal, setRoomActionModal] = useState(null);
    const mobileProfileRef = useRef(null);
    const roomActionRef = useRef(null);

    const api = useMemo(() => {
        const instance = axios.create({ baseURL: API });
        instance.interceptors.request.use((config) => {
            if (token) config.headers.Authorization = `Bearer ${token}`;
            if (activeRoomId) config.headers['X-Room-Id'] = activeRoomId;
            return config;
        });
        return instance;
    }, [token, activeRoomId]);

    useEffect(() => {
        if (!token) {
            setAuthLoading(false);
            return;
        }
        let active = true;
        setAuthLoading(true);
        setRoomsLoading(true);

        Promise.all([
            api.get('/auth/me'),
            api.get('/rooms'),
        ])
            .then(([userRes, roomsRes]) => {
                if (!active) return;

                const nextRooms = Array.isArray(roomsRes.data) ? roomsRes.data : [];
                const persistedRoomId = Number(localStorage.getItem('odor_room_id')) || null;
                const resolvedRoom = nextRooms.find((room) => room.id === activeRoomId)
                    || nextRooms.find((room) => room.id === persistedRoomId)
                    || nextRooms[0]
                    || null;

                setUser(userRes.data);
                setRooms(nextRooms);
                setActiveRoomId(resolvedRoom?.id || null);
                if (resolvedRoom?.id) {
                    localStorage.setItem('odor_room_id', String(resolvedRoom.id));
                } else {
                    localStorage.removeItem('odor_room_id');
                    setInRoomExperience(false);
                }
            })
            .catch(() => {
                localStorage.removeItem('odor_token');
                localStorage.removeItem('odor_room_id');
                setToken(null);
                setUser(null);
                setRooms([]);
                setActiveRoomId(null);
                setInRoomExperience(false);
            })
            .finally(() => {
                if (active) {
                    setRoomsLoading(false);
                    setAuthLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [token, api]);

    const showToast = (msg, type = 'success') => setToast({ msg, type });
    const applyRooms = (nextRooms, preferredRoomId = null) => {
        const safeRooms = Array.isArray(nextRooms) ? nextRooms : [];
        const resolvedRoom = safeRooms.find((room) => room.id === preferredRoomId)
            || safeRooms.find((room) => room.id === activeRoomId)
            || safeRooms[0]
            || null;

        setRooms(safeRooms);
        setActiveRoomId(resolvedRoom?.id || null);

        if (resolvedRoom?.id) {
            localStorage.setItem('odor_room_id', String(resolvedRoom.id));
        } else {
            localStorage.removeItem('odor_room_id');
        }
    };

    const reloadRooms = async (preferredRoomId = null) => {
        const { data } = await api.get('/rooms');
        applyRooms(data, preferredRoomId);
        return Array.isArray(data) ? data : [];
    };

    const activateRoom = (room) => {
        const roomId = Number(room?.id || 0);
        if (!roomId) return;
        setActiveRoomId(roomId);
        localStorage.setItem('odor_room_id', String(roomId));
    };

    const handleLogout = () => {
        setMobileProfileOpen(false);
        setRoomActionOpen(false);
        setRoomActionModal(null);
        localStorage.removeItem('odor_token');
        localStorage.removeItem('odor_room_id');
        setToken(null);
        setUser(null);
        setRooms([]);
        setActiveRoomId(null);
        setInRoomExperience(false);
        navigate('/login', { replace: true });
    };
    useEffect(() => {
        if (!toast.msg) return;
        const timer = setTimeout(() => setToast({ msg: '', type: 'success' }), 2800);
        return () => clearTimeout(timer);
    }, [toast]);

    useEffect(() => {
        setMobileProfileOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        setRoomActionOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!roomsLoading && !activeRoomId) {
            setInRoomExperience(false);
        }
    }, [roomsLoading, activeRoomId]);

    useEffect(() => {
        if (location.pathname === '/rooms') {
            setInRoomExperience(false);
            return;
        }

        if (location.pathname === '/login') {
            return;
        }

        const parsed = parseRoomRoute(location.pathname);
        if (!parsed) {
            return;
        }

        setActiveRoomId(parsed.roomId);
        setTab(parsed.section);
        setInRoomExperience(true);
    }, [location.pathname]);

    useEffect(() => {
        if (authLoading) return;

        if (!token) {
            return;
        }

        if (location.pathname === '/login') {
            navigate('/rooms', { replace: true });
            return;
        }

        if (location.pathname === '/') {
            navigate('/rooms', { replace: true });
            return;
        }

        const parsed = parseRoomRoute(location.pathname);
        if (!parsed && location.pathname !== '/rooms') {
            navigate('/rooms', { replace: true });
            return;
        }

        if (!parsed || roomsLoading) {
            return;
        }

        const targetRoom = rooms.find((room) => room.id === parsed.roomId);
        if (!targetRoom) {
            navigate('/rooms', { replace: true });
            return;
        }

        const allowedSections = ['dashboard', 'leaderboard', 'profile', ...(targetRoom?.can_manage ? ['admin', 'verification-history'] : [])];
        if (!allowedSections.includes(parsed.section)) {
            navigate(buildRoomPath(parsed.roomId, 'dashboard'), { replace: true });
        }
    }, [authLoading, token, user, rooms, roomsLoading, location.pathname, navigate]);

    useEffect(() => {
        if (!mobileProfileOpen) return undefined;

        const onPointerDown = (event) => {
            if (mobileProfileRef.current && !mobileProfileRef.current.contains(event.target)) {
                setMobileProfileOpen(false);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setMobileProfileOpen(false);
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('touchstart', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('touchstart', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [mobileProfileOpen]);

    useEffect(() => {
        if (!roomActionOpen) return undefined;

        const onPointerDown = (event) => {
            if (roomActionRef.current && !roomActionRef.current.contains(event.target)) {
                setRoomActionOpen(false);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setRoomActionOpen(false);
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('touchstart', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('touchstart', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [roomActionOpen]);

    if (authLoading && token) {
        return <LoadingScreen />;
    }

    if (!token) {
        if (location.pathname !== '/login') {
            return <Navigate to="/login" replace />;
        }

        return (
            <AuthScreen
                onAuth={(payload) => {
                    localStorage.setItem('odor_token', payload.token);
                    setToken(payload.token);
                    setUser(payload.user);
                    setInRoomExperience(false);
                    showToast('Selamat datang, ' + payload.user.name + '!');
                    navigate('/rooms', { replace: true });
                }}
            />
        );
    }

    if (!user) {
        return <LoadingScreen />;
    }

    const activeRoom = rooms.find((room) => room.id === activeRoomId) || null;
    const canCreateRoom = user.role === 'admin';
    const canManageRoom = Boolean(activeRoom?.can_manage);
    const navItems = activeRoom && inRoomExperience
        ? [
            { id: 'dashboard', label: 'Beranda', icon: <IconHome /> },
            { id: 'leaderboard', label: 'Leaderboard', icon: <IconTrophy /> },
            { id: 'profile', label: 'Profil', icon: <IconUser /> },
            ...(canManageRoom
                ? [
                    { id: 'admin', label: 'Admin', icon: <IconAdmin /> },
                    { id: 'verification-history', label: 'Riwayat Verifikasi', icon: <IconHistory /> },
                ]
                : []),
        ]
        : [];
    const displayTitle = !inRoomExperience
        ? 'Rooms'
        : activeRoom?.name || navItems.find((n) => n.id === tab)?.label || 'Beranda';
    const openRoomActionModal = (mode) => {
        setRoomActionOpen(false);
        setMobileProfileOpen(false);
        setRoomActionModal(mode);
    };
    const enterRoomExperience = (room) => {
        activateRoom(room);
        setTab('dashboard');
        setInRoomExperience(true);
        navigate(buildRoomPath(room.id, 'dashboard'));
    };

    return (
        <div className={`layout ${activeRoom && inRoomExperience ? 'layout-with-sidebar' : 'layout-roomless'}`}>
            {/* — Desktop Sidebar — */}
            {activeRoom && inRoomExperience && (
                <aside className="sidebar">
                    <div className="sidebar-brand">
                        <div className="brand-title">One Day One New Behavior</div>
                    </div>
                    <nav className="sidebar-nav">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                className={`nav-item ${tab === item.id ? 'active' : ''}`}
                                onClick={() => {
                                    setTab(item.id);
                                    navigate(buildRoomPath(activeRoom.id, item.id));
                                }}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>
                    <div className="sidebar-footer">
                        <div className="sidebar-user">
                            <Avatar user={user} size={36} />
                            <div className="sidebar-user-info">
                                <strong>{user.name}</strong>
                                <small>{user.department || 'No department'}</small>
                            </div>
                        </div>
                        <button
                            className="logout-btn"
                            onClick={handleLogout}
                        >
                            Keluar
                        </button>
                    </div>
                </aside>
            )}

            {/* — Main Content — */}
            <main className="content">
                <header className="topbar">
                    <div className="topbar-title">
                        <span>{displayTitle}</span>
                        {activeRoom && inRoomExperience && <small className="topbar-room-meta">{activeRoom.membership_role?.toUpperCase()}</small>}
                    </div>
                    <div className="topbar-right">
                        {!canManageRoom && activeRoom && inRoomExperience && (
                            <button className="spot-fab" onClick={() => setSpottingOpen(true)} title="Spotting teman lupa">
                                <IconCamera />
                                <span>Quick Spot!</span>
                            </button>
                        )}
                        {!inRoomExperience && (
                            <div className="topbar-action-menu" ref={roomActionRef}>
                                <button
                                    type="button"
                                    className="topbar-plus-btn"
                                    onClick={() => {
                                        setMobileProfileOpen(false);
                                        setRoomActionOpen((prev) => !prev);
                                    }}
                                    aria-expanded={roomActionOpen}
                                    aria-label="Buka aksi room"
                                    title="Buat atau gabung room"
                                >
                                    <IconPlus />
                                </button>
                                {roomActionOpen && (
                                    <div className="topbar-action-dropdown">
                                        <button type="button" className="topbar-action-item" onClick={() => openRoomActionModal('join')}>
                                            Gabung Room
                                        </button>
                                        {canCreateRoom && (
                                            <button type="button" className="topbar-action-item" onClick={() => openRoomActionModal('create')}>
                                                Buat Room
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="desktop-topbar-avatar">
                            <Avatar user={user} size={38} />
                        </div>
                        <div className="mobile-profile-menu" ref={mobileProfileRef}>
                            <button
                                type="button"
                                className="mobile-profile-trigger"
                                onClick={() => {
                                    setRoomActionOpen(false);
                                    setMobileProfileOpen((prev) => !prev);
                                }}
                                aria-expanded={mobileProfileOpen}
                                aria-label="Buka menu profil"
                            >
                                <Avatar user={user} size={38} />
                            </button>
                            {mobileProfileOpen && (
                                <div className="mobile-profile-dropdown">
                                    <button type="button" className="mobile-profile-logout" onClick={handleLogout}>
                                        Keluar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="page-wrapper">
                    {!inRoomExperience && (
                        <RoomHubPage
                            api={api}
                            user={user}
                            rooms={rooms}
                            roomsLoading={roomsLoading}
                            activeRoom={activeRoom}
                            onRoomSelected={(room) => {
                                enterRoomExperience(room);
                            }}
                            onRoomsChange={(nextRooms, preferredRoomId = null) => applyRooms(nextRooms, preferredRoomId)}
                            onReloadRooms={reloadRooms}
                            onToast={showToast}
                        />
                    )}
                    {inRoomExperience && tab === 'dashboard' && activeRoom && (
                        <DashboardPage
                            api={api}
                            onToast={showToast}
                            onOpenSpotting={() => setSpottingOpen(true)}
                            isAdmin={canManageRoom}
                        />
                    )}
                    {inRoomExperience && tab === 'leaderboard' && activeRoom && <LeaderboardPage api={api} />}
                    {inRoomExperience && tab === 'profile' && activeRoom && <ProfilePage api={api} onToast={showToast} onUserUpdate={setUser} />}
                    {inRoomExperience && tab === 'admin' && activeRoom && canManageRoom && <AdminPage api={api} onToast={showToast} />}
                    {inRoomExperience && tab === 'verification-history' && activeRoom && canManageRoom && <VerificationHistoryPage api={api} />}
                </div>
            </main>

            {/* — Spotting Modal — */}
            {!canManageRoom && activeRoom && inRoomExperience && (
                <SpottingModal
                    api={api}
                    isOpen={spottingOpen}
                    onClose={() => setSpottingOpen(false)}
                    onSubmitted={() => showToast('Spot berhasil dikirim, menunggu verifikasi admin')}
                    currentUserId={user.id}
                />
            )}
            <RoomAccessModal
                open={Boolean(roomActionModal)}
                mode={roomActionModal}
                isAdmin={canCreateRoom}
                api={api}
                onClose={() => setRoomActionModal(null)}
                onRoomReady={async (room) => {
                    const updatedRooms = await reloadRooms(room?.id || null);
                    applyRooms(updatedRooms, room?.id || null);
                    if (room?.id) {
                        enterRoomExperience(room);
                    }
                }}
                onToast={showToast}
            />
            {/* — Mobile Bottom Nav — */}
            {activeRoom && inRoomExperience && (
                <nav className="bottom-nav">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            className={`bnav-item ${tab === item.id ? 'active' : ''}`}
                            onClick={() => {
                                setTab(item.id);
                                navigate(buildRoomPath(activeRoom.id, item.id));
                            }}
                        >
                            <span className="bnav-icon">{item.icon}</span>
                            <span className="bnav-label">{item.label}</span>
                        </button>
                    ))}
                </nav>
            )}

            {/* — Toast — */}
            {toast.msg && (
                <div className={`toast toast-${toast.type}`}>
                    {toast.msg}
                </div>
            )}
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    AUTH SCREEN
———————————————————————————————————————————————————————————— */
function AuthScreen({ onAuth }) {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ email: '', password: '' });

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const payload = { email: form.email, password: form.password };
            const { data } = await axios.post('/api/auth/login', payload);
            onAuth(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal autentikasi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell">
            <div className="auth-bg-circle auth-bg-1" />
            <div className="auth-bg-circle auth-bg-2" />
            <form className="auth-card" onSubmit={submit}>
                <h2 className="auth-title">One Day One New Behavior</h2>
                <p className="auth-sub">Masuk ke akunmu</p>
                <div className="field-group">
                    <label>Email</label>
                    <input
                        required
                        type="email"
                        placeholder="email@perusahaan.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                </div>
                <div className="field-group">
                    <label>Password</label>
                    <div className="password-field">
                        <input
                            required
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Masukkan password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                        />
                        <button
                            type="button"
                            className="password-toggle-btn"
                            onClick={() => setShowPassword((prev) => !prev)}
                            title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                        >
                            {showPassword ? <IconEyeOff /> : <IconEye />}
                        </button>
                    </div>
                </div>

                {error && <p className="error-msg">{error}</p>}

                <button type="submit" className="primary-btn" disabled={loading}>
                    {loading ? <span className="btn-spinner" /> : 'Masuk'}
                </button>
            </form>
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    ROOM HUB
———————————————————————————————————————————————————————————— */
function RoomHubPage({ api, user, rooms, roomsLoading, activeRoom, onRoomSelected, onRoomsChange, onReloadRooms, onToast }) {
    const [savingSettings, setSavingSettings] = useState(false);
    const [settingsRoom, setSettingsRoom] = useState(null);
    const [roomMenuOpenId, setRoomMenuOpenId] = useState(null);
    const [deleteRoomTarget, setDeleteRoomTarget] = useState(null);
    const [deletingRoom, setDeletingRoom] = useState(false);
    const [settingsForm, setSettingsForm] = useState({
        name: '',
        description: '',
        photo: null,
        photoPreview: '',
        remove_photo: false,
        invite_code_type: 'generated',
        invite_code_enabled: true,
        invite_code: '',
    });

    useEffect(() => {
        if (!settingsRoom) {
            setSettingsForm({
                name: '',
                description: '',
                photo: null,
                photoPreview: '',
                remove_photo: false,
                invite_code_type: 'generated',
                invite_code_enabled: true,
                invite_code: '',
            });
            return;
        }

        setSettingsForm({
            name: settingsRoom.name || '',
            description: settingsRoom.description || '',
            photo: null,
            photoPreview: settingsRoom.photo ? storageUrl(settingsRoom.photo) : '',
            remove_photo: false,
            invite_code_type: settingsRoom.invite_code_type || 'generated',
            invite_code_enabled: Boolean(settingsRoom.invite_code_enabled),
            invite_code: settingsRoom.invite_code || '',
        });
    }, [settingsRoom]);

    useEffect(() => {
        return () => {
            if (settingsForm.photoPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(settingsForm.photoPreview);
            }
        };
    }, [settingsForm.photoPreview]);

    useEffect(() => {
        if (!roomMenuOpenId) return undefined;

        const handlePointerDown = (event) => {
            if (event.target instanceof Element && event.target.closest('.room-card-menu')) {
                return;
            }
            setRoomMenuOpenId(null);
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setRoomMenuOpenId(null);
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [roomMenuOpenId]);

    const submitSettings = async (event, extraPayload = {}) => {
        event?.preventDefault?.();
        if (!settingsRoom || savingSettings) return;

        setSavingSettings(true);
        try {
            const payload = new FormData();
            payload.append('name', settingsForm.name.trim());
            payload.append('description', settingsForm.description.trim() || '');
            payload.append('invite_code_enabled', settingsForm.invite_code_enabled ? '1' : '0');
            payload.append('invite_code_type', settingsForm.invite_code_type);
            payload.append('invite_code', settingsForm.invite_code_type === 'manual' ? settingsForm.invite_code.trim() : '');
            if (settingsForm.photo) {
                payload.append('photo', settingsForm.photo);
            }
            if (settingsForm.remove_photo) {
                payload.append('remove_photo', '1');
            }
            if (extraPayload.regenerate_invite_code) {
                payload.append('regenerate_invite_code', '1');
            }

            await api.post(`/rooms/${settingsRoom.id}?_method=PATCH`, payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const updatedRooms = await onReloadRooms?.(settingsRoom.id);
            onRoomsChange?.(updatedRooms, settingsRoom.id);
            onToast?.(extraPayload.regenerate_invite_code ? 'Kode undangan berhasil diganti' : 'Pengaturan room berhasil disimpan');
            const refreshedRoom = Array.isArray(updatedRooms)
                ? updatedRooms.find((room) => room.id === settingsRoom.id) || null
                : null;

            if (extraPayload.regenerate_invite_code && refreshedRoom) {
                setSettingsRoom(refreshedRoom);
            } else if (!extraPayload.regenerate_invite_code) {
                setSettingsRoom(null);
            }
            if (!extraPayload.regenerate_invite_code) {
                setRoomMenuOpenId(null);
            }
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal menyimpan pengaturan room', 'error');
        } finally {
            setSavingSettings(false);
        }
    };

    const closeDeleteModal = () => {
        if (deletingRoom) return;
        setDeleteRoomTarget(null);
    };

    const confirmDeleteRoom = async () => {
        if (!deleteRoomTarget || deletingRoom) return;

        setDeletingRoom(true);
        try {
            await api.delete(`/rooms/${deleteRoomTarget.id}`);
            onToast?.('Room berhasil dihapus');
            const preferredRoomId = activeRoom?.id === deleteRoomTarget.id ? null : activeRoom?.id || null;
            const updatedRooms = await onReloadRooms?.(preferredRoomId);
            onRoomsChange?.(updatedRooms, preferredRoomId);
            setDeleteRoomTarget(null);
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal menghapus room', 'error');
        } finally {
            setDeletingRoom(false);
        }
    };

    const roomFallbackPalette = ['#82EDA6', '#ABF0F9', '#F9C9DB'];
    const getRoomFallbackColor = (room) => {
        const key = String(room?.id ?? room?.name ?? '0');
        let hash = 0;
        for (let i = 0; i < key.length; i += 1) {
            hash = (hash * 31 + key.charCodeAt(i)) % roomFallbackPalette.length;
        }
        return roomFallbackPalette[hash];
    };

    return (
        <div className="page-grid">
            <div className="room-hero-card">
                <div>
                    <h2 className="admin-hero-title">Pilih ruang Ruangan yang ingin Anda masuki</h2>
                    <p className="admin-hero-desc">
                        Gunakan tombol plus di navbar untuk gabung room atau membuat room baru. Setelah masuk,
                        Anda bisa langsung berpindah ke modul 1D1NB di room tersebut.
                    </p>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🗂️ Room Saya</h3>
                    <span className="tag">{rooms.length}</span>
                </div>
                <div className={`room-card-grid ${rooms.length === 1 ? 'single-room' : ''}`}>
                    {roomsLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!roomsLoading && rooms.map((room) => (
                        <div key={room.id} className={`room-card ${activeRoom?.id === room.id ? 'active' : ''}`}>
                            <div className="room-card-cover">
                                {room.photo ? (
                                    <img src={storageUrl(room.photo)} alt={room.name} className="room-card-cover-img" />
                                ) : (
                                    <div
                                        className="room-card-cover-fallback"
                                        style={{
                                            background: getRoomFallbackColor(room),
                                            color: '#ffffff',
                                        }}
                                    >
                                        <span>{room.name?.slice(0, 1)?.toUpperCase() || 'R'}</span>
                                    </div>
                                )}
                                <div className="room-card-cover-overlay" />
                            </div>
                            <div className="room-card-top">
                                <div>
                                    <strong>{room.name}</strong>
                                    <small>{room.description || 'Tanpa keterangan room'}</small>
                                </div>
                                <div className="room-card-actions">
                                    <span className="tag">{room.membership_role}</span>
                                    {room.can_manage && (
                                        <div className="room-card-menu">
                                            <button
                                                type="button"
                                                className="room-card-menu-btn"
                                                aria-label={`Aksi untuk ${room.name}`}
                                                aria-expanded={roomMenuOpenId === room.id}
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    setRoomMenuOpenId((prev) => (prev === room.id ? null : room.id));
                                                }}
                                            >
                                                <IconMore />
                                            </button>
                                            {roomMenuOpenId === room.id && (
                                                <div className="room-card-dropdown" onClick={(event) => event.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        className="room-card-dropdown-item"
                                                        onClick={() => {
                                                            setRoomMenuOpenId(null);
                                                            setSettingsRoom(room);
                                                        }}
                                                    >
                                                        Pengaturan
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="room-card-dropdown-item"
                                                        onClick={() => {
                                                            setRoomMenuOpenId(null);
                                                            setDeleteRoomTarget(room);
                                                        }}
                                                    >
                                                        Hapus Room
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="room-card-meta">
                                <span>Kode: {room.invite_code || '-'}</span>
                                <span>{room.invite_code_enabled ? 'Invite aktif' : 'Invite nonaktif'}</span>
                            </div>
                            <div className="report-actions">
                                <button
                                    type="button"
                                    className={`verify-btn room-action-btn ${activeRoom?.id === room.id ? 'room-action-btn--active' : 'room-action-btn--enter'}`}
                                    onClick={() => onRoomSelected(room)}
                                >
                                    Masuk Room
                                </button>
                            </div>
                        </div>
                    ))}
                    {!roomsLoading && rooms.length === 0 && (
                        <div className="empty-state">
                            <span>🚪</span>
                            <p>Belum ada room. Gabung dengan kode atau buat room baru jika kamu admin.</p>
                        </div>
                    )}
                </div>
            </div>
            <RoomSettingsModal
                open={Boolean(settingsRoom)}
                room={settingsRoom}
                settingsForm={settingsForm}
                savingSettings={savingSettings}
                onClose={() => {
                    if (savingSettings) return;
                    setSettingsRoom(null);
                }}
                onChange={setSettingsForm}
                onSubmit={submitSettings}
            />
            <RoomDeleteConfirmModal
                open={Boolean(deleteRoomTarget)}
                room={deleteRoomTarget}
                deleting={deletingRoom}
                onClose={closeDeleteModal}
                onConfirm={confirmDeleteRoom}
            />
        </div>
    );
}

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

function RoomDeleteConfirmModal({ open, room, deleting = false, onClose, onConfirm }) {
    if (!open || !room) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card room-delete-modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-header-title">Hapus Room</div>
                    <button type="button" className="modal-close-btn" onClick={onClose} disabled={deleting}>
                        <IconClose />
                    </button>
                </div>
                <div className="room-delete-hero">
                    <div className="room-delete-icon">
                        <IconTrash />
                    </div>
                    <div className="room-delete-meta">
                        <strong>{room.name}</strong>
                        <span className="room-delete-tag">Aksi ini tidak bisa dibatalkan</span>
                    </div>
                </div>
                <div className="room-delete-body">
                    <p>Apakah kamu yakin ingin menghapus room ini?</p>
                    <div className="room-delete-actions">
                        <button type="button" className="room-delete-cancel" onClick={onClose} disabled={deleting}>
                            Batal
                        </button>
                        <button type="button" className="reject-btn room-delete-confirm" onClick={onConfirm} disabled={deleting}>
                            {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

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
            onToast?.('Masukkan kode room dulu', 'error');
            return;
        }

        setJoining(true);
        try {
            const { data } = await api.post('/rooms/join', { code });
            onToast?.('Berhasil bergabung ke room');
            await onRoomReady?.(data);
            onClose?.();
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal bergabung ke room', 'error');
        } finally {
            setJoining(false);
        }
    };

    const submitCreate = async (event) => {
        event.preventDefault();
        if (creating || !isAdmin) return;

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
            onToast?.('Nama room wajib diisi', 'error');
            return;
        }

        setCreating(true);
        try {
            const { data } = await api.post('/rooms', payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            onToast?.('Room berhasil dibuat');
            await onRoomReady?.(data);
            onClose?.();
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal membuat room', 'error');
        } finally {
            setCreating(false);
        }
    };

    const isJoinMode = mode === 'join';
    const title = isJoinMode ? 'Gabung Room' : 'Buat Room Baru';
    const description = isJoinMode
        ? 'Masukkan kode undangan room untuk langsung bergabung.'
        : 'Siapkan room baru, atur kode undangan, lalu masuk ke room tersebut.';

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
                            <label>Kode room</label>
                            <input
                                value={joinCode}
                                onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                                placeholder="Masukkan kode undangan"
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="primary-btn" disabled={joining}>
                            {joining ? 'Menghubungkan...' : 'Gabung ke Room'}
                        </button>
                    </form>
                ) : (
                    <form className="spot-form room-access-form" onSubmit={submitCreate}>
                        <div className="field-group">
                            <label>Gambar room</label>
                            <div className="room-photo-field">
                                <div className="room-photo-preview">
                                    {createForm.photoPreview ? (
                                        <img src={createForm.photoPreview} alt="Preview room" />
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
                            <label>Nama room</label>
                            <input
                                value={createForm.name}
                                onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
                                placeholder="Contoh: Room Marketing Batch 1"
                                autoFocus
                            />
                        </div>
                        <div className="field-group">
                            <label>Keterangan room</label>
                            <textarea
                                rows="4"
                                value={createForm.description}
                                onChange={(event) => setCreateForm((prev) => ({ ...prev, description: event.target.value }))}
                                placeholder="Deskripsi singkat room"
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
                            {creating ? 'Membuat room...' : 'Buat Room & Masuk'}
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
function DashboardPage({ api, onOpenSpotting, onToast, isAdmin = false }) {
    const [myStats, setMyStats] = useState(null);
    const [topThree, setTopThree] = useState([]);
    const [selectedLeader, setSelectedLeader] = useState(null);
    const [pending, setPending] = useState([]);
    const [pendingPage, setPendingPage] = useState(1);
    const PENDING_PAGE_SIZE = 5;
    const [statusUpdatingId, setStatusUpdatingId] = useState(null);
    const [rejectingReport, setRejectingReport] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [adminUsers, setAdminUsers] = useState([]);
    const [rules, setRules] = useState([]);
    const [photoViewer, setPhotoViewer] = useState({ open: false, photos: [], index: 0, title: '' });

    const load = () => {
        api.get('/dashboard/leaderboard?period=all-time&limit=3').then((res) => setTopThree(res.data));
        if (isAdmin) {
            api.get('/admin/reports/pending').then((res) => setPending(res.data));
            api.get('/admin/users').then((res) => setAdminUsers(res.data));
            api.get('/rules').then((res) => setRules(res.data));
        } else {
            api.get('/profile').then((res) => setMyStats(res.data.stats));
        }
    };

    useEffect(load, [api, isAdmin]);

    useEffect(() => {
        const totalPages = Math.max(1, Math.ceil(pending.length / PENDING_PAGE_SIZE));
        if (pendingPage > totalPages) {
            setPendingPage(totalPages);
        }
    }, [pending.length, pendingPage]);

    const nonAdminCount = adminUsers.filter((u) => u.role !== 'admin').length;
    const adminCount = adminUsers.filter((u) => u.role === 'admin').length;

    const closeRejectModal = () => {
        if (statusUpdatingId) return;
        setRejectingReport(null);
        setRejectReason('');
    };

    const updatePendingStatus = async (id, status, reason = null) => {
        if (statusUpdatingId === id) return;

        setStatusUpdatingId(id);
        try {
            const payload = { status };
            if (status === 'rejected') {
                payload.reject_reason = reason;
            }

            await api.patch(`/admin/violations/${id}/status`, payload);
            setPending((prev) => {
                const updated = prev.filter((report) => report.id !== id);
                // Reset to page 1 if current page becomes empty after removal
                const totalPages = Math.max(1, Math.ceil(updated.length / PENDING_PAGE_SIZE));
                setPendingPage((p) => Math.min(p, totalPages));
                return updated;
            });
            onToast?.(`Laporan ${status === 'verified' ? 'diverifikasi' : 'ditolak'}`);

            // Refresh dependent admin cards without blocking button UX.
            api.get('/dashboard/leaderboard?period=all-time&limit=3').then((res) => setTopThree(res.data));
            api.get('/admin/users').then((res) => setAdminUsers(res.data));
            closeRejectModal();
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal memproses laporan. Coba lagi.', 'error');
        } finally {
            setStatusUpdatingId(null);
        }
    };

    const submitRejectReport = () => {
        const trimmedReason = rejectReason.trim();
        if (!rejectingReport) return;
        if (!trimmedReason) {
            onToast?.('Alasan reject wajib diisi', 'error');
            return;
        }

        updatePendingStatus(rejectingReport.id, 'rejected', trimmedReason);
    };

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
    const openLeaderDetail = (user, rank) => setSelectedLeader({ ...user, rank });
    const closeLeaderDetail = () => setSelectedLeader(null);

    return (
        <div className="page-grid">
            {isAdmin && (
                <div className="admin-hero-card">
                    <div className="admin-hero-content">
                        <h2 className="admin-hero-title">Admin Dashboard</h2>
                        <p className="admin-hero-desc">
                            Halaman ini khusus admin untuk verifikasi laporan pending dan monitoring data sistem.
                        </p>
                    </div>
                </div>
            )}

            {!isAdmin && (
                <div className="cta-card">
                    <div className="cta-content">
                        <h2 className="cta-title">Spot Teman Lupa</h2>
                        <p className="cta-desc">
                            Tangkap teman yang lupa melakukan kebiasaan. Dapatkan <span className="cta-xp">+1 XP</span> untuk spot valid!
                        </p>
                        <div className="cta-footer">
                            <button className="spot-unified-btn" onClick={onOpenSpotting}>
                                <span className="sub-left">
                                    <svg className="sub-cam-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                        <circle cx="12" cy="13" r="4" />
                                    </svg>
                                    <span className="sub-label">Mulai Spotting</span>
                                </span>
                            </button>
                        </div>
                    </div>
                    <div className="cta-ornament" aria-hidden="true">
                        <span className="cta-camera-badge">
                            <IconCamera />
                        </span>
                        <span className="cta-spark-badge">
                            <svg className="cta-spark-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2l1.8 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z" />
                                <path d="M19 14l.9 2.2L22 17l-2.1.8L19 20l-.8-2.2L16 17l2.2-.8L19 14z" />
                            </svg>
                        </span>
                    </div>
                </div>
            )}

            <div className={`stat-row ${isAdmin ? 'stat-row-admin' : ''}`}>
                {isAdmin ? (
                    <>
                        <StatCard label="Total Karyawan" value={nonAdminCount} emoji="👥" color="blue" />
                        <StatCard label="Laporan Pending" value={pending.length} emoji="⏳" color="amber" />
                        <StatCard label="Admin Aktif" value={adminCount} emoji="🛡️" color="purple" />
                        <StatCard label="Total Rules" value={rules.length} emoji="📋" color="red" />
                    </>
                ) : (
                    <>
                        <StatCard label="Total Skor" value={myStats?.points ?? 0} emoji="⭐" color="amber" />
                        <StatCard label="Hari Streak" value={myStats?.streak_days ?? 0} emoji="🔥" color="red" />
                        <StatCard label="Total Spot" value={myStats?.total_reports ?? 0} emoji="📌" color="blue" />
                        <StatCard label="Rank Saya" value={myStats?.rank ?? '-'} emoji="🏅" color="purple" />
                    </>
                )}
            </div>

            {isAdmin && (() => {
                const pendingTotalPages = Math.max(1, Math.ceil(pending.length / PENDING_PAGE_SIZE));
                const pendingStart = pending.length === 0 ? 0 : ((pendingPage - 1) * PENDING_PAGE_SIZE) + 1;
                const pendingEnd = Math.min(pendingPage * PENDING_PAGE_SIZE, pending.length);
                const pendingSlice = pending.slice(
                    (pendingPage - 1) * PENDING_PAGE_SIZE,
                    pendingPage * PENDING_PAGE_SIZE
                );
                return (
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">🔔 Verifikasi Laporan Pending</h3>
                            {pending.length > 0 && <span className="badge-count">{pending.length}</span>}
                        </div>
                        {pending.length > 0 && (
                            <div className="history-helper">
                                Menampilkan {pendingStart}-{pendingEnd} dari {pending.length} laporan
                            </div>
                        )}
                        <div className="history-list">
                            {pendingSlice.map((report) => (
                                <div key={report.id} className="history-item pending-report">
                                    <div className="history-top">
                                        <strong className="history-rule">{report.rule?.name}</strong>
                                        <span className="badge pending">PENDING</span>
                                    </div>
                                    <small className="history-meta">
                                        {report.reporter?.name || '-'} {'->'} {report.violator?.name || '-'}
                                    </small>
                                    {report.description && <p className="history-desc">{report.description}</p>}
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
                                    <div className="report-actions">
                                        <button
                                            type="button"
                                            className="verify-btn"
                                            onClick={() => updatePendingStatus(report.id, 'verified')}
                                            disabled={statusUpdatingId === report.id}
                                        >
                                            {statusUpdatingId === report.id ? 'Memproses...' : 'Verify'}
                                        </button>
                                        <button
                                            type="button"
                                            className="reject-btn"
                                            onClick={() => {
                                                setRejectingReport(report);
                                                setRejectReason('');
                                            }}
                                            disabled={statusUpdatingId === report.id}
                                        >
                                            {statusUpdatingId === report.id ? 'Memproses...' : 'Reject'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {pending.length === 0 && (
                                <div className="empty-state">
                                    <span>✅</span>
                                    <p>Mantap! Tidak ada laporan pending</p>
                                </div>
                            )}
                        </div>
                        <PaginationControls
                            page={pendingPage}
                            lastPage={pendingTotalPages}
                            onPageChange={setPendingPage}
                        />
                    </div>
                );
            })()}

            <div className="card">
                <div className="hall-of-fame-header">
                    <h3 className="hall-of-fame-title">🏆 Top 3 Leaderboard</h3>
                    <span className="hall-of-fame-meta">Top 3 All Time</span>
                </div>
                <div className="hall-of-fame-stage">
                    {(() => {
                        const ranks = [1, 2, 3];
                        const orderedRanks = [2, 1, 3];
                        const users = orderedRanks.map((rank) => topThree.find((u) => Number(u.rank) === rank) || topThree[rank - 1] || null);
                        const points = users.map((u) => Number(u?.total_points ?? 0));
                        const maxPoints = Math.max(...points, 1);
                        const minPoints = Math.min(...points, 0);
                        const range = maxPoints - minPoints;
                        const minHeight = 120;
                        const maxHeight = 190;
                        const heightFor = (value) => {
                            const normalized = range === 0 ? 0.5 : (value - minPoints) / range;
                            return Math.round(minHeight + normalized * (maxHeight - minHeight));
                        };

                        return orderedRanks.map((rank, idx) => {
                            const user = users[idx];
                            const score = Number(user?.total_points ?? 0);
                            const cardHeight = heightFor(score);
                            const initialsLabel = user?.name ? initials(user.name) : '--';
                            const fullName = user?.name || '—';
                            const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : '—';
                            return (
                                <div key={rank} className={`hof-podium rank-${rank}`}>
                                    <div className="hof-avatar-wrap">
                                        {rank === 1 && <span className="hof-crown">👑</span>}
                                        <div className="hof-avatar">{initialsLabel}</div>
                                        <span className="hof-rank">{rank}</span>
                                    </div>
                                    <div className="hof-card" style={{ minHeight: `${cardHeight}px` }}>
                                        <strong className="hof-name">
                                            <span className="hof-name-full">{fullName}</span>
                                            <span className="hof-name-first">{firstName}</span>
                                        </strong>
                                        <span className="hof-points">
                                            {user?.total_points ?? '-'}
                                            <small>XP</small>
                                        </span>
                                    </div>
                                </div>
                            );
                        });
                    })()}
                </div>
            </div>

            <div className="rules-card">
                <h4 className="rules-title">Rules</h4>
                <ul className="rules-list">
                    <li><span className="rule-dot green" />Spotting terverifikasi: <strong>+1 XP</strong></li>
                    <li><span className="rule-dot red" />Kena spotting terverifikasi: <strong>-1 XP</strong></li>
                    <li><span className="rule-dot blue" />XP dihitung setelah verifikasi admin</li>
                </ul>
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
            <UserDetailModal
                open={!!selectedLeader}
                user={selectedLeader}
                onClose={closeLeaderDetail}
            />
            <RejectReasonModal
                open={Boolean(rejectingReport)}
                report={rejectingReport}
                reason={rejectReason}
                onReasonChange={setRejectReason}
                onClose={closeRejectModal}
                onSubmit={submitRejectReport}
                submitting={Boolean(rejectingReport && statusUpdatingId === rejectingReport.id)}
            />
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    WEBCAM MODAL — Live Camera Preview
———————————————————————————————————————————————————————————— */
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

function SearchableSelect({
    value,
    options,
    placeholder = 'Pilih data...',
    searchPlaceholder = 'Cari data...',
    emptyText = 'Data tidak ditemukan.',
    onChange,
    disabled = false,
}) {
    const rootRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');

    const selectedOption = useMemo(
        () => options.find((option) => String(option.value) === String(value)),
        [options, value]
    );

    const filteredOptions = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        if (!keyword) return options;
        return options.filter((option) => String(option.label).toLowerCase().includes(keyword));
    }, [options, query]);

    useEffect(() => {
        if (!open) return undefined;

        const handlePointerDown = (event) => {
            if (rootRef.current && !rootRef.current.contains(event.target)) {
                setOpen(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [open]);

    useEffect(() => {
        if (!open) {
            setQuery('');
        }
    }, [open]);

    const selectOption = (nextValue) => {
        onChange(String(nextValue));
        setOpen(false);
        setQuery('');
    };

    return (
        <div className={`search-select ${open ? 'open' : ''} ${disabled ? 'disabled' : ''}`} ref={rootRef}>
            <button
                type="button"
                className={`search-select-trigger ${value ? '' : 'is-placeholder'}`}
                onClick={() => {
                    if (disabled) return;
                    setOpen((prev) => !prev);
                }}
                disabled={disabled}
            >
                <span className="search-select-value">{selectedOption?.label || placeholder}</span>
                <span className={`search-select-caret ${open ? 'open' : ''}`} aria-hidden="true">▾</span>
            </button>

            {open && (
                <div className="search-select-menu">
                    <input
                        type="text"
                        className="search-select-search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={searchPlaceholder}
                        autoFocus
                    />

                    <div className="search-select-options">
                        <button
                            type="button"
                            className={`search-select-option ${!value ? 'active' : ''}`}
                            onClick={() => selectOption('')}
                        >
                            {placeholder}
                        </button>

                        {filteredOptions.length === 0 ? (
                            <p className="search-select-empty">{emptyText}</p>
                        ) : (
                            filteredOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`search-select-option ${String(option.value) === String(value) ? 'active' : ''}`}
                                    onClick={() => selectOption(option.value)}
                                >
                                    {option.label}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    SPOTTING MODAL — 2-Step Flow
———————————————————————————————————————————————————————————— */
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
function LeaderboardPage({ api }) {
    const [period, setPeriod] = useState('all-time');
    const [department, setDepartment] = useState('all');
    const [scoreSort, setScoreSort] = useState('desc');
    const [rows, setRows] = useState([]);
    const [selectedLeader, setSelectedLeader] = useState(null);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [selectedMonthPeriod, setSelectedMonthPeriod] = useState(() => new Date().toISOString().slice(0, 7));
    const [selectedMonth, setSelectedMonth] = useState(() => String(new Date().getMonth() + 1));
    const [selectedYear, setSelectedYear] = useState(() => String(new Date().getFullYear()));
    const [selectedWeek, setSelectedWeek] = useState(() => String(Math.min(5, Math.ceil(new Date().getDate() / 7))));

    const yearOptions = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const startYear = currentYear - 5;
        const endYear = currentYear + 1;
        return Array.from({ length: (endYear - startYear) + 1 }, (_, index) => String(startYear + index));
    }, []);

    const weekOptions = useMemo(() => {
        const yearNum = Number(selectedYear);
        const monthNum = Number(selectedMonth);
        const safeYear = Number.isFinite(yearNum) ? yearNum : new Date().getFullYear();
        const safeMonth = Number.isFinite(monthNum) && monthNum >= 1 && monthNum <= 12 ? monthNum : (new Date().getMonth() + 1);
        const daysInMonth = new Date(safeYear, safeMonth, 0).getDate();
        const maxWeek = Math.ceil(daysInMonth / 7);

        return Array.from({ length: maxWeek }, (_, index) => {
            const week = index + 1;
            const start = (week - 1) * 7 + 1;
            const end = Math.min(start + 6, daysInMonth);
            return { value: String(week), label: `Minggu ${week} (${start}-${end})` };
        });
    }, [selectedMonth, selectedYear]);

    useEffect(() => {
        if (period !== 'weekly') return;
        if (weekOptions.some((opt) => opt.value === selectedWeek)) return;
        setSelectedWeek(weekOptions[weekOptions.length - 1]?.value || '1');
    }, [period, selectedWeek, weekOptions]);

    useEffect(() => {
        setPage(1);
    }, [period, department, scoreSort, selectedDate, selectedWeek, selectedMonth, selectedYear, selectedMonthPeriod]);

    useEffect(() => {
        const params = new URLSearchParams({
            period,
            department,
            sort: scoreSort,
            page: String(page),
            per_page: '10',
        });

        if (period === 'daily' && selectedDate) {
            params.set('date', selectedDate);
        }

        if (period === 'weekly') {
            params.set('week', selectedWeek);
            params.set('month', selectedMonth);
            params.set('year', selectedYear);
        }

        if (period === 'monthly' && selectedMonthPeriod) {
            params.set('month', selectedMonthPeriod);
        }

        if (period === 'yearly') {
            params.set('year', selectedYear);
        }

        const query = `/dashboard/leaderboard?${params.toString()}`;
        setLoading(true);
        api.get(query)
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : (Array.isArray(payload) ? payload : []);
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setRows(items);
                setLastPage(maxPage);
                setTotal(Number(payload.total || items.length));

                if (page > maxPage) {
                    setPage(maxPage);
                }
            })
            .finally(() => setLoading(false));
    }, [api, page, period, department, scoreSort, selectedDate, selectedWeek, selectedMonth, selectedYear, selectedMonthPeriod]);
    const openLeaderDetail = (user, rank) => setSelectedLeader({ ...user, rank });
    const closeLeaderDetail = () => setSelectedLeader(null);

    return (
        <div className="page-grid">
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🏆 Leaderboard</h3>
                    <span className="tag">Total {total}</span>
                </div>
                <div className="filter-row leaderboard-filter-row">
                    <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                        {PERIODS.map((opt) => (
                            <option key={opt.id} value={opt.id}>{opt.label}</option>
                        ))}
                    </select>
                    <select value={department} onChange={(e) => setDepartment(e.target.value)}>
                        <option value="all">Semua Departemen</option>
                        {DEPARTMENTS.filter((dep) => dep !== 'all').map((dep) => (
                            <option key={dep} value={dep}>{dep}</option>
                        ))}
                    </select>
                    <select value={scoreSort} onChange={(e) => setScoreSort(e.target.value)}>
                        <option value="desc">Nilai Terbanyak</option>
                        <option value="asc">Nilai Tersedikit</option>
                    </select>
                </div>
                {period === 'daily' && (
                    <div className="leaderboard-time-row single">
                        <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
                    </div>
                )}
                {period === 'monthly' && (
                    <div className="leaderboard-time-row single">
                        <input type="month" value={selectedMonthPeriod} onChange={(e) => setSelectedMonthPeriod(e.target.value)} />
                    </div>
                )}
                {period === 'weekly' && (
                    <div className="leaderboard-time-row weekly">
                        <select value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)}>
                            {weekOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                            {MONTH_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                            {yearOptions.map((year) => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                )}
                {period === 'yearly' && (
                    <div className="leaderboard-time-row single">
                        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                            {yearOptions.map((year) => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                )}
                <div className="leaderboard-list">
                    {loading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!loading && rows.map((row, index) => (
                        <LeaderboardRow
                            key={row.id}
                            user={row}
                            rank={row.rank || (((page - 1) * 10) + index + 1)}
                            onClick={openLeaderDetail}
                        />
                    ))}
                    {!loading && rows.length === 0 && (
                        <div className="empty-state">
                            <span>📊</span>
                            <p>Belum ada data untuk filter ini</p>
                        </div>
                    )}
                </div>
                {!loading && lastPage > 1 && (
                    <div className="history-pagination">
                        <button
                            type="button"
                            className="history-page-btn"
                            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                            disabled={page === 1}
                            aria-label="Halaman sebelumnya"
                        >
                            {'<'}
                        </button>
                        {Array.from({ length: lastPage }, (_, index) => {
                            const pageNo = index + 1;
                            return (
                                <button
                                    type="button"
                                    key={pageNo}
                                    className={`history-page-btn ${pageNo === page ? 'active' : ''}`}
                                    onClick={() => setPage(pageNo)}
                                >
                                    {pageNo}
                                </button>
                            );
                        })}
                        <button
                            type="button"
                            className="history-page-btn"
                            onClick={() => setPage((prev) => Math.min(prev + 1, lastPage))}
                            disabled={page === lastPage}
                            aria-label="Halaman berikutnya"
                        >
                            {'>'}
                        </button>
                    </div>
                )}
            </div>
            <UserDetailModal
                open={!!selectedLeader}
                user={selectedLeader}
                onClose={closeLeaderDetail}
            />
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    PROFILE PAGE
———————————————————————————————————————————————————————————— */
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
                                        {record.violator?.name} - {new Date(record.incident_at).toLocaleString()}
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
function AdminPage({ api, onToast }) {
    const [users, setUsers] = useState([]);
    const [usersPage, setUsersPage] = useState(1);
    const [usersLastPage, setUsersLastPage] = useState(1);
    const [usersTotal, setUsersTotal] = useState(0);
    const [usersLoading, setUsersLoading] = useState(true);

    const [rules, setRules] = useState([]);
    const [rulesPage, setRulesPage] = useState(1);
    const [rulesLastPage, setRulesLastPage] = useState(1);
    const [rulesTotal, setRulesTotal] = useState(0);
    const [rulesLoading, setRulesLoading] = useState(true);

    const [deletedRules, setDeletedRules] = useState([]);
    const [deletedRulesPage, setDeletedRulesPage] = useState(1);
    const [deletedRulesLastPage, setDeletedRulesLastPage] = useState(1);
    const [deletedRulesTotal, setDeletedRulesTotal] = useState(0);
    const [deletedRulesLoading, setDeletedRulesLoading] = useState(true);

    const [ruleForm, setRuleForm] = useState({ name: '', description: '', category: 'Internal Behavior' });
    const [editingRuleId, setEditingRuleId] = useState(null);
    const ruleFormRef = useRef(null);
    const ruleNameInputRef = useRef(null);
    const [pointTargetUsers, setPointTargetUsers] = useState([]);
    const [pointTargetLoading, setPointTargetLoading] = useState(true);
    const [manualPointSubmitting, setManualPointSubmitting] = useState(false);
    const [manualPointForm, setManualPointForm] = useState({
        userId: '',
        points: '',
        note: '',
        evidence: null,
        evidencePreview: '',
    });

    /* â”€â”€ Report Download State â”€â”€ */
    const [reportPeriod, setReportPeriod] = useState('monthly');
    const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [reportMonth, setReportMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const [reportYear, setReportYear] = useState(() => String(new Date().getFullYear()));
    const [downloading, setDownloading] = useState(null); // 'excel' | 'pdf' | null

    const loadUsers = (targetPage = usersPage) => {
        setUsersLoading(true);
        return api.get('/admin/users', {
            params: {
                paginate: 1,
                per_page: PAGE_SIZE,
                page: targetPage,
            },
        })
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : [];
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setUsers(items);
                setUsersLastPage(maxPage);
                setUsersTotal(Number(payload.total || items.length));

                if (targetPage > maxPage) {
                    setUsersPage(maxPage);
                }
            })
            .catch(() => {
                setUsers([]);
                setUsersLastPage(1);
                setUsersTotal(0);
            })
            .finally(() => setUsersLoading(false));
    };

    const loadRules = (targetPage = rulesPage) => {
        setRulesLoading(true);
        return api.get('/rules', {
            params: {
                paginate: 1,
                per_page: PAGE_SIZE,
                page: targetPage,
            },
        })
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : [];
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setRules(items);
                setRulesLastPage(maxPage);
                setRulesTotal(Number(payload.total || items.length));

                if (targetPage > maxPage) {
                    setRulesPage(maxPage);
                }
            })
            .catch(() => {
                setRules([]);
                setRulesLastPage(1);
                setRulesTotal(0);
            })
            .finally(() => setRulesLoading(false));
    };

    const loadDeletedRules = (targetPage = deletedRulesPage) => {
        setDeletedRulesLoading(true);
        return api.get('/admin/rules/deleted', {
            params: {
                paginate: 1,
                per_page: PAGE_SIZE,
                page: targetPage,
            },
        })
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : [];
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setDeletedRules(items);
                setDeletedRulesLastPage(maxPage);
                setDeletedRulesTotal(Number(payload.total || items.length));

                if (targetPage > maxPage) {
                    setDeletedRulesPage(maxPage);
                }
            })
            .catch(() => {
                setDeletedRules([]);
                setDeletedRulesLastPage(1);
                setDeletedRulesTotal(0);
            })
            .finally(() => setDeletedRulesLoading(false));
    };

    useEffect(() => {
        loadUsers(usersPage);
    }, [api, usersPage]);

    useEffect(() => {
        let active = true;
        setPointTargetLoading(true);

        api.get('/users')
            .then((res) => {
                if (!active) return;
                const items = Array.isArray(res.data) ? res.data : [];
                setPointTargetUsers(items);

                setManualPointForm((prev) => {
                    if (prev.userId) return prev;
                    return {
                        ...prev,
                        userId: items[0]?.id ? String(items[0].id) : '',
                    };
                });
            })
            .catch(() => {
                if (!active) return;
                setPointTargetUsers([]);
            })
            .finally(() => {
                if (active) setPointTargetLoading(false);
            });

        return () => {
            active = false;
        };
    }, [api]);

    useEffect(() => {
        loadRules(rulesPage);
    }, [api, rulesPage]);

    useEffect(() => {
        loadDeletedRules(deletedRulesPage);
    }, [api, deletedRulesPage]);

    useEffect(() => {
        return () => {
            if (manualPointForm.evidencePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(manualPointForm.evidencePreview);
            }
        };
    }, [manualPointForm.evidencePreview]);

    useEffect(() => {
        if (!editingRuleId) return undefined;

        ruleFormRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });

        const timer = window.setTimeout(() => {
            ruleNameInputRef.current?.focus();
            ruleNameInputRef.current?.select();
        }, 300);

        return () => window.clearTimeout(timer);
    }, [editingRuleId]);

    const resetRuleForm = () => {
        setRuleForm({ name: '', description: '', category: 'Internal Behavior' });
        setEditingRuleId(null);
    };

    const normalizeRulePayload = () => {
        const name = ruleForm.name.trim();
        if (!name) return null;

        return {
            name,
            category: ruleForm.category.trim() || null,
            description: ruleForm.description.trim() || null,
        };
    };

    const beginEditRule = (rule) => {
        setEditingRuleId(rule.id);
        setRuleForm({
            name: rule.name || '',
            category: rule.category || '',
            description: rule.description || '',
        });
    };

    const submitRule = async (event) => {
        event.preventDefault();
        const payload = normalizeRulePayload();
        if (!payload) {
            onToast('Nama rule wajib diisi', 'error');
            return;
        }

        try {
            if (editingRuleId) {
                await api.put(`/admin/rules/${editingRuleId}`, payload);
                onToast('Rule berhasil diperbarui');
            } else {
                await api.post('/admin/rules', payload);
                onToast('Rule berhasil ditambahkan');
            }

            resetRuleForm();
            await loadRules(rulesPage);
        } catch (error) {
            onToast(error?.response?.data?.message || (editingRuleId ? 'Gagal memperbarui rule' : 'Gagal menambahkan rule'), 'error');
        }
    };

    const formatDateTime = (value) => {
        if (!value) return '-';
        return new Date(value).toLocaleString('id-ID', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const deleteRule = async (rule) => {
        const message = [
            `Apakah kamu yakin ingin menghapus peraturan "${rule.name}"?`,
            '',
            'Pastikan kamu yakin terhadap keputusanmu.',
            'Rule yang dihapus dapat dikembalikan jika belum lebih dari 30 hari.',
            'Setelah lewat 30 hari, rule akan terhapus permanen secara otomatis.',
        ].join('\n');

        if (!window.confirm(message)) return;

        try {
            const { data } = await api.delete(`/admin/rules/${rule.id}`);
            if (editingRuleId === rule.id) {
                resetRuleForm();
            }
            onToast(data?.message || 'Rule dipindahkan ke arsip');
            await Promise.all([
                loadRules(rulesPage),
                loadDeletedRules(deletedRulesPage),
            ]);
        } catch (error) {
            onToast(error?.response?.data?.message || 'Gagal menghapus rule', 'error');
        }
    };

    const restoreRule = async (ruleId) => {
        try {
            const { data } = await api.patch(`/admin/rules/${ruleId}/restore`);
            onToast(data?.message || 'Rule berhasil dipulihkan');
            await Promise.all([
                loadRules(rulesPage),
                loadDeletedRules(deletedRulesPage),
            ]);
        } catch (error) {
            onToast(error?.response?.data?.message || 'Gagal memulihkan rule', 'error');
        }
    };

    /* â”€â”€ Download Handler â”€â”€ */
    const downloadReport = async (format) => {
        if (downloading) return;
        setDownloading(format);

        const params = { format, period: reportPeriod };
        if (reportPeriod === 'daily') params.date = reportDate;
        if (reportPeriod === 'monthly') params.month = reportMonth;
        if (reportPeriod === 'yearly') params.year = reportYear;

        const endpoint = format === 'excel' ? '/admin/export/excel' : '/admin/export/pdf';
        const ext = format === 'excel' ? 'csv' : 'pdf';
        const label = reportPeriod === 'daily'
            ? reportDate
            : reportPeriod === 'monthly'
                ? reportMonth
                : reportYear;

        try {
            const res = await api.get(endpoint, { params, responseType: 'blob' });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `laporan-poin-${reportPeriod}-${label}.${ext}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            onToast(`Laporan ${format.toUpperCase()} berhasil didownload`);
        } catch {
            onToast('Gagal mendownload laporan', 'error');
        } finally {
            setDownloading(null);
        }
    };

    const submitManualPoint = async (event) => {
        event.preventDefault();
        if (manualPointSubmitting) return;

        const userId = Number(manualPointForm.userId);
        const points = Number(manualPointForm.points);
        const note = manualPointForm.note.trim();

        if (!userId) {
            onToast('Pilih user dulu', 'error');
            return;
        }

        if (!Number.isInteger(points) || points === 0) {
            onToast('Poin harus angka bulat dan tidak boleh 0', 'error');
            return;
        }

        setManualPointSubmitting(true);
        try {
            const payload = new FormData();
            payload.append('points', String(points));
            if (note) payload.append('note', note);
            if (manualPointForm.evidence) {
                payload.append('evidence', manualPointForm.evidence);
            }

            await api.post(`/admin/users/${userId}/points`, payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (manualPointForm.evidencePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(manualPointForm.evidencePreview);
            }

            setManualPointForm((prev) => ({
                ...prev,
                points: '',
                note: '',
                evidence: null,
                evidencePreview: '',
            }));
            onToast('Poin manual berhasil ditambahkan');
            await loadUsers(usersPage);
        } catch (error) {
            onToast(error?.response?.data?.message || 'Gagal menambahkan poin manual', 'error');
        } finally {
            setManualPointSubmitting(false);
        }
    };

    return (
        <div className="page-grid">
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">➕ Input Poin Manual</h3>
                    <span className="tag">Admin Only</span>
                </div>
                <form className="spot-form" onSubmit={submitManualPoint}>
                    <div className="report-filter-row manual-point-row">
                        <div className="field-group">
                            <label>User Tujuan</label>
                            <SearchableSelect
                                value={manualPointForm.userId}
                                onChange={(value) => setManualPointForm({ ...manualPointForm, userId: value })}
                                options={pointTargetUsers.map((u) => ({
                                    value: String(u.id),
                                    label: `${u.name} (${u.department || '-'})`,
                                }))}
                                placeholder={pointTargetLoading ? 'Memuat user...' : 'Pilih user'}
                                searchPlaceholder="Cari user..."
                                emptyText={pointTargetLoading ? 'Memuat data...' : 'User tidak ditemukan.'}
                                disabled={pointTargetLoading || manualPointSubmitting}
                            />
                        </div>
                        <div className="field-group">
                            <label>Jumlah Poin (+/-)</label>
                            <input
                                type="number"
                                value={manualPointForm.points}
                                onChange={(e) => setManualPointForm({ ...manualPointForm, points: e.target.value })}
                                placeholder="Contoh: 5 atau -2"
                                min="-100"
                                max="100"
                                step="1"
                                disabled={manualPointSubmitting}
                            />
                        </div>
                    </div>
                    <div className="field-group">
                        <label>Catatan (opsional)</label>
                        <textarea
                            placeholder="Contoh: Akumulasi poin sebelum aplikasi berjalan"
                            value={manualPointForm.note}
                            onChange={(e) => setManualPointForm({ ...manualPointForm, note: e.target.value })}
                            disabled={manualPointSubmitting}
                        />
                    </div>
                    <div className="field-group">
                        <label>Evidence / Bukti (opsional)</label>
                        <div className="manual-point-evidence-field">
                            {manualPointForm.evidencePreview ? (
                                <div className="manual-point-evidence-preview">
                                    <img src={manualPointForm.evidencePreview} alt="Preview bukti poin manual" />
                                </div>
                            ) : (
                                <div className="manual-point-evidence-empty">
                                    Upload gambar bukti jika diperlukan
                                </div>
                            )}
                            <div className="manual-point-evidence-actions">
                                <label className="room-photo-upload-btn">
                                    Pilih Gambar
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                        hidden
                                        disabled={manualPointSubmitting}
                                        onChange={(event) => {
                                            const file = event.target.files?.[0] || null;
                                            if (!file) return;
                                            if (!file.type.startsWith('image/')) {
                                                onToast('File bukti harus berupa gambar', 'error');
                                                event.target.value = '';
                                                return;
                                            }

                                            setManualPointForm((prev) => {
                                                if (prev.evidencePreview?.startsWith('blob:')) {
                                                    URL.revokeObjectURL(prev.evidencePreview);
                                                }
                                                return {
                                                    ...prev,
                                                    evidence: file,
                                                    evidencePreview: URL.createObjectURL(file),
                                                };
                                            });
                                            event.target.value = '';
                                        }}
                                    />
                                </label>
                                {manualPointForm.evidencePreview && (
                                    <button
                                        type="button"
                                        className="room-photo-delete-btn"
                                        disabled={manualPointSubmitting}
                                        onClick={() => {
                                            setManualPointForm((prev) => {
                                                if (prev.evidencePreview?.startsWith('blob:')) {
                                                    URL.revokeObjectURL(prev.evidencePreview);
                                                }
                                                return {
                                                    ...prev,
                                                    evidence: null,
                                                    evidencePreview: '',
                                                };
                                            });
                                        }}
                                    >
                                        Hapus Bukti
                                    </button>
                                )}
                            </div>
                            <small className="manual-point-evidence-hint">
                                Format: JPG, JPEG, PNG, atau WEBP. Maksimal 3 MB.
                            </small>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={manualPointSubmitting || pointTargetUsers.length === 0}
                    >
                        {manualPointSubmitting ? 'Menyimpan...' : 'Simpan Poin Manual'}
                    </button>
                </form>
            </div>

            {/* User Management */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">👥 Manajemen User</h3>
                    <span className="tag">Total {usersTotal}</span>
                </div>
                <div className="history-list">
                    {usersLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!usersLoading && users.map((u) => (
                        <div key={u.id} className="history-item">
                            <div className="between">
                                <div className="user-row">
                                    <Avatar user={u} size={36} />
                                    <div>
                                        <strong>{u.name}</strong>
                                        <small style={{ display: 'block', color: 'var(--muted)' }}>{u.department || '-'} - {u.role}</small>
                                    </div>
                                </div>
                                <span className="point-chip">{u.points} pts</span>
                            </div>
                        </div>
                    ))}
                    {!usersLoading && users.length === 0 && (
                        <div className="empty-state">
                            <span>👥</span>
                            <p>Belum ada data user</p>
                        </div>
                    )}
                </div>
                {!usersLoading && (
                    <PaginationControls
                        page={usersPage}
                        lastPage={usersLastPage}
                        onPageChange={setUsersPage}
                    />
                )}
            </div>

            {/* â”€â”€ Download Laporan Poin â”€â”€ */}
            <div className="card report-panel">
                <div className="card-header">
                    <h3 className="card-title">📊 Download Laporan Poin</h3>
                </div>
                <div className="report-body">
                    <p className="report-hint">Pilih periode dan format file, lalu unduh laporan poin karyawan.</p>

                    {/* Filter Row */}
                    <div className="report-filter-row">
                        {/* Period Selector */}
                        <div className="field-group">
                            <label>Periode</label>
                            <select value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)}>
                                <option value="daily">Harian</option>
                                <option value="monthly">Bulanan</option>
                                <option value="yearly">Tahunan</option>
                            </select>
                        </div>

                        {/* Conditional Date Picker */}
                        <div className="field-group">
                            <label>
                                {reportPeriod === 'daily' ? 'Tanggal' : reportPeriod === 'monthly' ? 'Bulan' : 'Tahun'}
                            </label>
                            {reportPeriod === 'daily' && (
                                <input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} />
                            )}
                            {reportPeriod === 'monthly' && (
                                <input type="month" value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} />
                            )}
                            {reportPeriod === 'yearly' && (
                                <input
                                    type="number"
                                    value={reportYear}
                                    min="2020"
                                    max="2035"
                                    onChange={(e) => setReportYear(e.target.value)}
                                    placeholder="Contoh: 2026"
                                />
                            )}
                        </div>
                    </div>

                    {/* Download Buttons */}
                    <div className="report-dl-row">
                        {/* Excel */}
                        <button
                            className="dl-btn dl-btn-excel"
                            onClick={() => downloadReport('excel')}
                            disabled={!!downloading}
                            title="Download sebagai CSV (Excel)"
                        >
                            {downloading === 'excel' ? (
                                <span className="btn-spinner" />
                            ) : (
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="8" y1="13" x2="16" y2="13" />
                                    <line x1="8" y1="17" x2="16" y2="17" />
                                    <polyline points="10 9 9 9 8 9" />
                                </svg>
                            )}
                            {downloading === 'excel' ? 'Memproses...' : 'Download Excel (CSV)'}
                        </button>

                        {/* PDF */}
                        <button
                            className="dl-btn dl-btn-pdf"
                            onClick={() => downloadReport('pdf')}
                            disabled={!!downloading}
                            title="Download sebagai PDF"
                        >
                            {downloading === 'pdf' ? (
                                <span className="btn-spinner" />
                            ) : (
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="9" y1="15" x2="15" y2="15" />
                                </svg>
                            )}
                            {downloading === 'pdf' ? 'Memproses...' : 'Download PDF'}
                        </button>
                    </div>

                    <p className="report-note">
                        Catatan: Laporan hanya menghitung spotting yang sudah <strong>diverifikasi</strong>.
                    </p>
                </div>
            </div>

            {/* Rules CRUD */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">📋 Master Rules</h3>
                    <span className="tag">Total {rulesTotal}</span>
                </div>
                <form ref={ruleFormRef} className="spot-form" onSubmit={submitRule}>
                    <div className="field-group">
                        <label>Nama Rule</label>
                        <input ref={ruleNameInputRef} required placeholder="Nama rule" value={ruleForm.name} onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })} />
                    </div>
                    <div className="field-group">
                        <label>Kategori</label>
                        <input placeholder="Kategori" value={ruleForm.category} onChange={(e) => setRuleForm({ ...ruleForm, category: e.target.value })} />
                    </div>
                    <div className="field-group">
                        <label>Deskripsi</label>
                        <textarea placeholder="Deskripsi rule" value={ruleForm.description} onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })} />
                    </div>
                    <div className="rule-form-actions">
                        <button type="submit" className="primary-btn">
                            {editingRuleId ? 'Simpan Perubahan Rule' : '+ Tambah Rule'}
                        </button>
                        {editingRuleId && (
                            <button
                                type="button"
                                className="rule-cancel-btn"
                                onClick={resetRuleForm}
                            >
                                Batal Edit
                            </button>
                        )}
                    </div>
                    {editingRuleId && (
                        <small className="rule-edit-hint">
                            Mode edit aktif. Simpan perubahan atau klik Batal Edit untuk menambah rule baru.
                        </small>
                    )}
                </form>

                <p className="rule-softdelete-note">
                    Rule yang dihapus tidak langsung hilang dari database dan bisa di-restore dalam 30 hari.
                    Setelah lebih dari 30 hari, rule otomatis dihapus permanen.
                </p>

                <div className="history-list" style={{ marginTop: 8 }}>
                    {rulesLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!rulesLoading && rules.map((rule) => (
                        <div key={rule.id} className="history-item">
                            <div className="between">
                                <div className="rule-row-content">
                                    <strong>{rule.name}</strong>
                                    <small className="rule-row-meta">{rule.category || '-'}</small>
                                    <small className="rule-row-meta rule-row-description">{rule.description || '-'}</small>
                                </div>
                                <div className="rule-row-actions">
                                    <button
                                        type="button"
                                        className="edit-btn"
                                        onClick={() => beginEditRule(rule)}
                                        disabled={editingRuleId === rule.id}
                                    >
                                        {editingRuleId === rule.id ? 'Sedang Diedit' : 'Edit'}
                                    </button>
                                    <button
                                        type="button"
                                        className="reject-btn"
                                        onClick={() => deleteRule(rule)}
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {!rulesLoading && rules.length === 0 && (
                        <div className="empty-state">
                            <span>📋</span>
                            <p>Belum ada rule aktif</p>
                        </div>
                    )}
                </div>
                {!rulesLoading && (
                    <PaginationControls
                        page={rulesPage}
                        lastPage={rulesLastPage}
                        onPageChange={setRulesPage}
                    />
                )}
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">♻️ Restore Rules</h3>
                    <span className="tag">{deletedRulesTotal}</span>
                </div>
                <div className="history-list">
                    {deletedRulesLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!deletedRulesLoading && deletedRules.map((rule) => (
                        <div key={rule.id} className="history-item">
                            <div className="between">
                                <div>
                                    <strong>{rule.name}</strong>
                                    <small className="deleted-rule-meta">
                                        {rule.category || '-'} - Dihapus {formatDateTime(rule.deleted_at)}
                                    </small>
                                    <small className="deleted-rule-meta">
                                        Sisa waktu restore: {rule.days_left} hari
                                    </small>
                                </div>
                                <button
                                    type="button"
                                    className="verify-btn"
                                    onClick={() => restoreRule(rule.id)}
                                >
                                    Restore
                                </button>
                            </div>
                        </div>
                    ))}
                    {!deletedRulesLoading && deletedRules.length === 0 && (
                        <div className="empty-state">
                            <span>♻️</span>
                            <p>Tidak ada rule terhapus. Data yang lebih dari 30 hari akan hilang otomatis.</p>
                        </div>
                    )}
                </div>
                {!deletedRulesLoading && (
                    <PaginationControls
                        page={deletedRulesPage}
                        lastPage={deletedRulesLastPage}
                        onPageChange={setDeletedRulesPage}
                    />
                )}
            </div>
        </div>
    );
}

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
                                {report.reporter?.name || '-'} {'->'} {report.violator?.name || '-'} | Diproses {new Date(report.updated_at).toLocaleString('id-ID')}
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
function AvatarSpotlightModal({ open, user, onClose }) {
    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose?.();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    if (!open || !user) return null;

    const profilePhotoUrl = user.photo_url || storageUrl(user.photo);

    return (
        <div className="ig-avatar-overlay" onClick={onClose}>
            <div className="ig-avatar-modal" onClick={(event) => event.stopPropagation()}>
                <div className="ig-avatar-stage">
                    <div className="ig-avatar-ring">
                        {profilePhotoUrl ? (
                            <img src={profilePhotoUrl} alt={user.name || 'Foto profil'} />
                        ) : (
                            <div className="ig-avatar-fallback">{initials(user.name)}</div>
                        )}
                    </div>
                    <h4>{user.name || '-'}</h4>
                    <p>{user.department || user.position || 'Member'}</p>
                </div>
                <p className="ig-avatar-hint">Tap area luar untuk kembali</p>
            </div>
        </div>
    );
}

function UserDetailModal({ open, user, onClose }) {
    const [avatarSpotlightOpen, setAvatarSpotlightOpen] = useState(false);

    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose?.();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    useEffect(() => {
        if (!open) {
            setAvatarSpotlightOpen(false);
        }
    }, [open, user?.id]);

    if (!open || !user) return null;

    const score = Number(user.total_points || 0);
    const scoreLabel = score > 0 ? `+${score}` : `${score}`;
    const profilePhotoUrl = storageUrl(user.photo);

    return (
        <>
            <div className="user-detail-overlay" onClick={onClose}>
                <div className="user-detail-modal" onClick={(event) => event.stopPropagation()}>
                    <div className="user-detail-header">
                        <strong>Detail User</strong>
                        <button type="button" className="image-preview-close" onClick={onClose} aria-label="Tutup detail user">
                            <IconClose />
                        </button>
                    </div>
                    <div className="user-detail-body">
                        <div className="user-detail-top">
                            <button
                                type="button"
                                className={`user-detail-avatar-btn ${profilePhotoUrl ? 'has-photo' : ''}`}
                                onClick={() => {
                                    setAvatarSpotlightOpen(true);
                                }}
                                aria-label={`Lihat tampilan profil ${user.name}`}
                            >
                                <Avatar user={user} size={68} />
                            </button>
                            <div className="user-detail-main">
                                <h4>{user.name || '-'}</h4>
                                <p>{user.department || '-'}</p>
                                <small>Klik avatar untuk tampilan profil</small>
                            </div>
                            <div className="user-detail-rank">#{user.rank || '-'}</div>
                        </div>
                        <div className="user-detail-grid">
                            <div className="user-detail-item">
                                <span>Email</span>
                                <strong>{user.email || '-'}</strong>
                            </div>
                            <div className="user-detail-item">
                                <span>Jabatan</span>
                                <strong>{user.position || '-'}</strong>
                            </div>
                            <div className="user-detail-item">
                                <span>Umur</span>
                                <strong>{user.age ?? '-'}</strong>
                            </div>
                            <div className="user-detail-item">
                                <span>Total Poin</span>
                                <strong>{scoreLabel}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <AvatarSpotlightModal
                open={avatarSpotlightOpen}
                user={user}
                onClose={() => setAvatarSpotlightOpen(false)}
            />
        </>
    );
}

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

function StatCard({ label, value, emoji, color }) {
    const numericValue = Number(value);
    const isNumeric = Number.isFinite(numericValue);
    const animated = useCounter(isNumeric ? numericValue : 0);
    return (
        <div className={`stat-card stat-${color}`}>
            <span className="stat-emoji">{emoji}</span>
            <h3 className="stat-num">{isNumeric ? animated : (value ?? '-')}</h3>
            <p className="stat-label">{label}</p>
        </div>
    );
}

function LeaderboardRow({ user, rank, onClick }) {
    const medals = { 1: '#1', 2: '#2', 3: '#3' };
    const medalClass = { 1: 'gold', 2: 'silver', 3: 'bronze' };
    const points = Number(user.total_points || 0);
    const pointsLabel = points > 0 ? `+${points}` : `${points}`;
    const isClickable = typeof onClick === 'function';
    const className = `lb-row ${medalClass[rank] || ''} ${isClickable ? 'clickable' : ''}`;
    const content = (
        <>
            <div className="lb-rank">{medals[rank] || `#${rank}`}</div>
            <Avatar user={user} size={44} />
            <div className="lb-info">
                <strong>{user.name}</strong>
                <small>{user.department || '-'}</small>
            </div>
            <div className="lb-points">
                <span>{pointsLabel}</span>
                <small>XP</small>
            </div>
        </>
    );

    if (isClickable) {
        return (
            <button
                type="button"
                className={`${className} lb-row-btn`}
                onClick={() => onClick(user, rank)}
                aria-label={`Lihat detail ${user.name}`}
            >
                {content}
            </button>
        );
    }

    return <div className={className}>{content}</div>;
}

/* â”€â”€ Bootstrap â”€â”€ */
const rootElement = document.getElementById('app');
try {
    createRoot(rootElement).render(<App />);
} catch (error) {
    rootElement.innerHTML = `<pre style="color:#b91c1c;padding:20px;">${String(error)}</pre>`;
}
