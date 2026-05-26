import React, { useEffect, useMemo, useState } from 'react';
import {
    Avatar,
    IconCamera,
    initials,
    PaginationControls,
    RejectReasonModal,
    STATUS_CLASS,
    storageUrl,
} from '../shared/core';
import StatCard from '../components/common/StatCard';
import ImagePreviewModal from '../components/modals/ImagePreviewModal';
import UserDetailModal from '../components/modals/UserDetailModal';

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
    const violatorNames = (report) => {
        const people = Array.isArray(report?.violators) && report.violators.length ? report.violators : [report?.violator].filter(Boolean);
        return people.map((person) => person?.name).filter(Boolean).join(', ') || '-';
    };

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
                                        {report.reporter?.name || '-'} {'->'} {violatorNames(report)}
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

export default DashboardPage;
