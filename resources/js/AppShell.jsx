import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    API,
    Avatar,
    buildRoomPath,
    IconAdmin,
    IconCamera,
    IconHistory,
    IconHome,
    IconPlus,
    IconTrophy,
    IconUser,
    LoadingScreen,
    parseRoomRoute,
} from './shared/core';
import AuthScreen from './pages/AuthScreen';
import RoomHubPage from './pages/RoomHubPage';
import RoomAccessModal from './components/rooms/RoomAccessModal';
import DashboardPage from './pages/DashboardPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import VerificationHistoryPage from './pages/VerificationHistoryPage';
import SpottingModal from './components/spotting/SpottingModal';
import OnboardingManager from './components/onboarding/OnboardingManager';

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
        window.location.assign('/');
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

    const activeRoom = rooms.find((room) => room.id === activeRoomId) || null;
    const canManageRoom = Boolean(activeRoom?.can_manage);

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

    const canCreateRoom = true;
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
        ? 'Perusahaan'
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
                            <button type="button" className="topbar-logout-btn" onClick={handleLogout}>
                                Keluar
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
                                    aria-label="Buka aksi perusahaan"
                                    title="Buat atau gabung perusahaan"
                                >
                                    <IconPlus />
                                </button>
                                {roomActionOpen && (
                                    <div className="topbar-action-dropdown">
                                        <button type="button" className="topbar-action-item" onClick={() => openRoomActionModal('join')}>
                                            Gabung Perusahaan
                                        </button>
                                        {canCreateRoom && (
                                            <button type="button" className="topbar-action-item" onClick={() => openRoomActionModal('create')}>
                                                Buat Perusahaan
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
                onRoomReady={async (room, action) => {
                    const updatedRooms = await reloadRooms(room?.id || null);
                    applyRooms(updatedRooms, room?.id || null);
                    // Setelah CREATE: tetap di halaman perusahaan
                    // Setelah JOIN: langsung masuk ke room
                    if (room?.id && action !== 'create') {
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

            {/* — Onboarding Tutorial — */}
            {user && (
                <OnboardingManager
                    user={user}
                    api={api}
                    inRoomExperience={inRoomExperience}
                    isAdmin={canManageRoom}
                    onUserUpdate={setUser}
                />
            )}
        </div>
    );
}

export default AppShell;
