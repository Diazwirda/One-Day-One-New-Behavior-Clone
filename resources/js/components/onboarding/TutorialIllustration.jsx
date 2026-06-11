import React from 'react';

/**
 * Renders tutorial illustrations.
 * Priority: real screenshot image → fallback SVG placeholder.
 *
 * Image files are expected at: /images/tutorial/<name>.png
 * (place them in public/images/tutorial/)
 */

/* ─── Fallback SVG placeholders (shown while image loads or if missing) ─── */
const C = {
    green: '#82eda6',
    teal: '#abf0f9',
    navy: '#1a3630',
    surface: '#ffffff',
    bg: '#f0fdf6',
    muted: '#94a3b8',
    light: '#f1f5f9',
    line: '#e2e8f0',
};

function PlaceholderSvg({ label }) {
    return (
        <svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect width="280" height="180" rx="16" fill={C.bg} />
            <rect x="80" y="50" width="120" height="80" rx="12" fill={C.surface} stroke={C.green} strokeWidth="2" strokeDasharray="6 3" />
            <text x="140" y="96" textAnchor="middle" fontSize="11" fill={C.muted} fontFamily="system-ui">{label}</text>
        </svg>
    );
}

/* ─── Map: illustration key → { imagePath, fallbackLabel } ─── */
const ILLUSTRATION_CONFIG = {
    /* Company */
    'company-join-create':  { image: '/images/tutorial/tutorial-company-1.png', label: 'Buat / Gabung Perusahaan' },
    'company-profile':      { image: '/images/tutorial/tutorial-company-2.png', label: 'Profil Perusahaan' },
    'company-invite-code':  { image: '/images/tutorial/tutorial-company-3.png', label: 'Kode Undangan' },
    'company-admin':        { image: '/images/tutorial/tutorial-company-4.png', label: 'Manajemen Admin' },
    'company-join-code':    { image: '/images/tutorial/tutorial-company-5.png', label: 'Gabung dengan Kode' },
    'company-role':         { image: '/images/tutorial/tutorial-company-5.png', label: 'Role Otomatis' },

    /* User */
    'user-spotting':        { image: '/images/tutorial/tutorial-user-1.png',    label: 'Mulai Spotting' },
    'user-pick-violation':  { image: '/images/tutorial/tutorial-user-2.png',    label: 'Pilih Teman & Pelanggaran' },
    'user-submit':          { image: '/images/tutorial/tutorial-user-3.png',    label: 'Kirim Laporan' },
    'user-points':          { image: '/images/tutorial/tutorial-user-4.png',    label: 'Sistem Poin XP' },
    'user-leaderboard':     { image: '/images/tutorial/tutorial-user-5.png',    label: 'Leaderboard' },

    /* Admin */
    'admin-verify':         { image: '/images/tutorial/tutorial-admin-1.png',   label: 'Verifikasi Laporan' },
    'admin-history':        { image: '/images/tutorial/tutorial-admin-2.png',   label: 'Riwayat Verifikasi' },
    'admin-points':         { image: '/images/tutorial/tutorial-admin-3.png',   label: 'Input Poin Manual' },
    'admin-report':         { image: '/images/tutorial/tutorial-admin-4.png',   label: 'Laporan Aktivitas' },
    'admin-rules':          { image: '/images/tutorial/tutorial-admin-5.png',   label: 'Master Rules' },
};

/**
 * TutorialIllustration
 *
 * Renders a real screenshot if the file exists, otherwise shows a placeholder.
 * Uses an <img> with onError fallback to SVG.
 */
function TutorialIllustration({ name }) {
    const [imgError, setImgError] = React.useState(false);

    // Reset error state when illustration key changes
    React.useEffect(() => {
        setImgError(false);
    }, [name]);

    const config = ILLUSTRATION_CONFIG[name];
    if (!config) return null;

    return (
        <div className="tutorial-illustration">
            {!imgError ? (
                <img
                    src={config.image}
                    alt={config.label}
                    className="tutorial-illustration-img"
                    onError={() => setImgError(true)}
                    loading="lazy"
                    draggable="false"
                />
            ) : (
                <PlaceholderSvg label={config.label} />
            )}
        </div>
    );
}

export default TutorialIllustration;
