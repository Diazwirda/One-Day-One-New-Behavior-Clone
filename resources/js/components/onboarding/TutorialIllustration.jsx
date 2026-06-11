import React from 'react';

/**
 * SVG illustrations for each tutorial step.
 * Uses the app's design token colors.
 */

/* Shared palette */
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

const Base = ({ children }) => (
    <svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="280" height="180" rx="16" fill={C.bg} />
        {children}
    </svg>
);

const Card = ({ x, y, w = 200, h = 120, children }) => (
    <>
        <rect x={x} y={y} width={w} height={h} rx="12" fill={C.surface} stroke={C.green} strokeWidth="2" />
        {children}
    </>
);

const Field = ({ x, y, w = 110, accent = false }) => (
    <>
        <rect x={x} y={y} width={w} height={9} rx="4.5" fill={accent ? C.green : C.light} />
    </>
);

/* ─── individual illustrations ─── */

const CompanyJoinCreate = () => (
    <Base>
        <rect x="20" y="40" width="110" height="100" rx="12" fill={C.surface} stroke={C.green} strokeWidth="2" />
        <rect x="40" y="62" width="70" height="8" rx="4" fill={C.green} />
        <rect x="48" y="78" width="54" height="6" rx="3" fill="#d1fae5" />
        <circle cx="75" cy="112" r="14" fill={C.green} />
        <path d="M69 112h12M75 106v12" stroke={C.navy} strokeWidth="2.5" strokeLinecap="round" />

        <rect x="150" y="40" width="110" height="100" rx="12" fill={C.surface} stroke={C.teal} strokeWidth="2" />
        <rect x="170" y="62" width="70" height="8" rx="4" fill={C.teal} />
        <rect x="178" y="78" width="54" height="6" rx="3" fill="#e0f7ff" />
        <circle cx="205" cy="112" r="14" fill={C.teal} />
        <path d="M199 112h12M208 109l-3 3 3 3" stroke={C.navy} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        <text x="130" y="96" textAnchor="middle" fontSize="13" fill={C.muted} fontWeight="700" fontFamily="system-ui">atau</text>
        <text x="75" y="156" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="600" fontFamily="system-ui">Buat Baru</text>
        <text x="205" y="156" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="600" fontFamily="system-ui">Bergabung</text>
    </Base>
);

const CompanyProfile = () => (
    <Base>
        <Card x="40" y="30" h={120}>
            <rect x="60" y="50" width="36" height="32" rx="6" fill={C.green} />
            <rect x="70" y="58" width="8" height="8" rx="2" fill={C.navy} />
            <rect x="82" y="58" width="8" height="8" rx="2" fill={C.navy} />
            <rect x="70" y="70" width="8" height="12" rx="2" fill={C.navy} />
            <text x="110" y="57" fontSize="9" fill={C.muted} fontFamily="system-ui">Nama Perusahaan</text>
            <rect x="106" y="62" width="110" height="9" rx="4" fill={C.light} stroke={C.line} strokeWidth="1" />
            <text x="108" y="70" fontSize="7" fill={C.navy} fontFamily="system-ui">PT. Contoh Perusahaan</text>
            <text x="110" y="83" fontSize="9" fill={C.muted} fontFamily="system-ui">Deskripsi</text>
            <rect x="106" y="88" width="110" height="24" rx="4" fill={C.light} stroke={C.line} strokeWidth="1" />
            <rect x="110" y="96" width="70" height="6" rx="3" fill="#d1fae5" />
            <rect x="152" y="128" width="64" height="14" rx="7" fill={C.green} />
            <text x="184" y="138" textAnchor="middle" fontSize="9" fill={C.navy} fontWeight="700" fontFamily="system-ui">Simpan</text>
        </Card>
    </Base>
);

const CompanyInviteCode = () => (
    <Base>
        <Card x="40" y="25" h={130}>
            <text x="140" y="48" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Kode Undangan</text>
            <rect x="60" y="56" width="100" height="20" rx="10" fill={C.green} opacity="0.3" stroke={C.green} strokeWidth="1.5" />
            <circle cx="74" cy="66" r="6" fill={C.green} />
            <text x="74" y="69" textAnchor="middle" fontSize="7" fill={C.navy} fontWeight="700" fontFamily="system-ui">✓</text>
            <text x="90" y="70" fontSize="9" fill={C.navy} fontFamily="system-ui">Otomatis</text>
            <rect x="168" y="56" width="96" height="20" rx="10" fill={C.light} stroke={C.line} strokeWidth="1.5" />
            <circle cx="182" cy="66" r="6" fill={C.light} stroke={C.line} strokeWidth="1.5" />
            <text x="196" y="70" fontSize="9" fill={C.muted} fontFamily="system-ui">Manual</text>
            <rect x="60" y="86" width="160" height="26" rx="8" fill="#f8fafc" stroke={C.green} strokeWidth="2" />
            <text x="140" y="103" textAnchor="middle" fontSize="13" fill={C.navy} fontWeight="700" fontFamily="system-ui" letterSpacing="4">ODR-2024</text>
            <text x="140" y="126" textAnchor="middle" fontSize="9" fill={C.muted} fontFamily="system-ui">Kode dibuat otomatis oleh sistem</text>
        </Card>
    </Base>
);

const CompanyAdmin = () => (
    <Base>
        <Card x="40" y="20" h={140}>
            <text x="140" y="42" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Kelola Admin</text>
            {[0, 1, 2].map((i) => (
                <g key={i}>
                    <circle cx="68" cy={62 + i * 34} r="14" fill={i === 0 ? C.green : C.light} stroke={i === 0 ? C.green : C.line} strokeWidth="1.5" />
                    <text x="68" y={66 + i * 34} textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="700" fontFamily="system-ui">
                        {['A', 'B', 'C'][i]}
                    </text>
                    <rect x="90" y={56 + i * 34} width="90" height="8" rx="4" fill={C.light} />
                    <rect x="90" y={67 + i * 34} width="60" height="6" rx="3" fill={i === 0 ? '#d1fae5' : C.line} />
                    <rect x="186" y={57 + i * 34} width="40" height="16" rx="8" fill={i === 0 ? C.green : '#f1f5f9'} />
                    <text x="206" y={68 + i * 34} textAnchor="middle" fontSize="7" fill={C.navy} fontWeight="600" fontFamily="system-ui">
                        {i === 0 ? 'Admin' : 'User'}
                    </text>
                </g>
            ))}
        </Card>
    </Base>
);

const CompanyJoinCode = () => (
    <Base>
        <Card x="50" y="30" w={180} h={120}>
            <text x="140" y="52" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Masukkan Kode Undangan</text>
            <rect x="70" y="62" width="140" height="28" rx="8" fill={C.light} stroke={C.green} strokeWidth="2" />
            <text x="140" y="81" textAnchor="middle" fontSize="14" fill={C.navy} fontWeight="700" fontFamily="system-ui" letterSpacing="3">ODR-XXXX</text>
            <rect x="94" y="100" width="92" height="18" rx="9" fill={C.green} />
            <text x="140" y="113" textAnchor="middle" fontSize="9" fill={C.navy} fontWeight="700" fontFamily="system-ui">Gabung Sekarang</text>
        </Card>
    </Base>
);

const CompanyRole = () => (
    <Base>
        <Card x="40" y="30" h={120}>
            <circle cx="140" cy="68" r="24" fill="#d1fae5" stroke={C.green} strokeWidth="2" />
            <text x="140" y="64" textAnchor="middle" fontSize="10" fill={C.navy} fontFamily="system-ui">👤</text>
            <text x="140" y="78" textAnchor="middle" fontSize="9" fill={C.navy} fontWeight="600" fontFamily="system-ui">User Baru</text>
            <path d="M116 96 L110 112 L170 112 L164 96" fill="none" stroke={C.green} strokeWidth="1.5" strokeDasharray="4 2" />
            <rect x="95" y="112" width="90" height="22" rx="11" fill={C.green} />
            <text x="140" y="127" textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="700" fontFamily="system-ui">✓  Role Biasa</text>
        </Card>
    </Base>
);

/* ─── User Page ─── */
const UserSpotting = () => (
    <Base>
        <rect x="40" y="30" width="200" height="120" rx="12" fill={C.surface} stroke={C.green} strokeWidth="2" />
        <circle cx="140" cy="78" r="28" fill="#d1fae5" />
        <path d="M126 78 a14 14 0 1 1 28 0 a14 14 0 1 1 -28 0" stroke={C.navy} strokeWidth="2" fill="none" />
        <circle cx="140" cy="78" r="5" fill={C.navy} />
        <rect x="82" y="116" width="116" height="22" rx="11" fill={C.green} />
        <text x="140" y="131" textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="700" fontFamily="system-ui">📷  Mulai Spotting</text>
    </Base>
);

const UserPickViolation = () => (
    <Base>
        <Card x="30" y="20" w={220} h={140}>
            <text x="140" y="42" textAnchor="middle" fontSize="10" fill={C.muted} fontFamily="system-ui">Pilih Teman</text>
            <circle cx="80" cy="68" r="18" fill={C.light} stroke={C.green} strokeWidth="2" />
            <text x="80" y="72" textAnchor="middle" fontSize="12" fill={C.navy} fontFamily="system-ui">A</text>
            <circle cx="118" cy="68" r="18" fill="#d1fae5" stroke={C.green} strokeWidth="2" />
            <text x="118" y="72" textAnchor="middle" fontSize="12" fill={C.navy} fontFamily="system-ui">B</text>
            <circle cx="156" cy="68" r="18" fill={C.light} stroke={C.line} strokeWidth="1" />
            <text x="156" y="72" textAnchor="middle" fontSize="12" fill={C.muted} fontFamily="system-ui">C</text>
            <text x="140" y="101" textAnchor="middle" fontSize="10" fill={C.muted} fontFamily="system-ui">Jenis Pelanggaran</text>
            <rect x="50" y="107" width="90" height="18" rx="9" fill={C.green} opacity="0.8" />
            <text x="95" y="119" textAnchor="middle" fontSize="9" fill={C.navy} fontFamily="system-ui">Terlambat Absen</text>
            <rect x="148" y="107" width="72" height="18" rx="9" fill={C.light} />
            <text x="184" y="119" textAnchor="middle" fontSize="9" fill={C.muted} fontFamily="system-ui">Lupa Absen</text>
        </Card>
    </Base>
);

const UserSubmit = () => (
    <Base>
        <Card x="40" y="30" h={120}>
            <circle cx="140" cy="72" r="26" fill="#d1fae5" />
            <path d="M128 72 l8 8 16-16" stroke={C.navy} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <text x="140" y="112" textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="600" fontFamily="system-ui">Laporan Dikirim</text>
            <text x="140" y="126" textAnchor="middle" fontSize="9" fill={C.muted} fontFamily="system-ui">Menunggu verifikasi admin…</text>
        </Card>
    </Base>
);

const UserPoints = () => (
    <Base>
        <rect x="30" y="30" width="100" height="120" rx="12" fill={C.surface} stroke={C.green} strokeWidth="2" />
        <text x="80" y="58" textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="700" fontFamily="system-ui">Pelapor</text>
        <circle cx="80" cy="90" r="22" fill="#d1fae5" />
        <text x="80" y="96" textAnchor="middle" fontSize="18" fill={C.navy} fontWeight="800" fontFamily="system-ui">+1</text>
        <text x="80" y="136" textAnchor="middle" fontSize="9" fill={C.green} fontWeight="700" fontFamily="system-ui">XP Diperoleh</text>

        <rect x="150" y="30" width="100" height="120" rx="12" fill={C.surface} stroke="#f9c9db" strokeWidth="2" />
        <text x="200" y="58" textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="700" fontFamily="system-ui">Pelanggar</text>
        <circle cx="200" cy="90" r="22" fill="#fce7f3" />
        <text x="200" y="96" textAnchor="middle" fontSize="18" fill="#b91c1c" fontWeight="800" fontFamily="system-ui">-1</text>
        <text x="200" y="136" textAnchor="middle" fontSize="9" fill="#b91c1c" fontWeight="700" fontFamily="system-ui">Poin Berkurang</text>
    </Base>
);

const UserLeaderboard = () => (
    <Base>
        <Card x="40" y="20" h={140}>
            <text x="140" y="42" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">🏆 Leaderboard</text>
            {[
                { rank: 1, name: 'Andi', pts: '+12', color: '#fbbf24' },
                { rank: 2, name: 'Budi', pts: '+9', color: '#94a3b8' },
                { rank: 3, name: 'Citra', pts: '+7', color: '#b45309' },
                { rank: 4, name: 'Kamu', pts: '+4', color: C.green },
            ].map(({ rank, name, pts, color }, i) => (
                <g key={rank}>
                    <rect x="58" y={52 + i * 24} width="164" height="20" rx="6" fill={rank === 4 ? '#d1fae5' : C.light} />
                    <text x="74" y={66 + i * 24} textAnchor="middle" fontSize="10" fill={color} fontWeight="700" fontFamily="system-ui">#{rank}</text>
                    <text x="120" y={66 + i * 24} fontSize="9" fill={C.navy} fontFamily="system-ui">{name}</text>
                    <text x="206" y={66 + i * 24} textAnchor="middle" fontSize="9" fill={C.navy} fontWeight="700" fontFamily="system-ui">{pts}</text>
                </g>
            ))}
        </Card>
    </Base>
);

/* ─── Admin Page ─── */
const AdminVerify = () => (
    <Base>
        <Card x="30" y="20" w={220} h={140}>
            <text x="140" y="42" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Verifikasi Laporan</text>
            <rect x="50" y="50" width="180" height="50" rx="8" fill={C.light} />
            <circle cx="70" cy="75" r="12" fill={C.green} />
            <text x="70" y="79" textAnchor="middle" fontSize="9" fill={C.navy} fontWeight="700" fontFamily="system-ui">A</text>
            <rect x="90" y="63" width="80" height="8" rx="4" fill="#d1fae5" />
            <rect x="90" y="76" width="56" height="6" rx="3" fill={C.line} />
            <rect x="152" y="66" width="58" height="8" rx="4" fill="#fef3c7" />
            <text x="181" y="73" textAnchor="middle" fontSize="7" fill="#92400e" fontFamily="system-ui">⏳ Menunggu</text>
            <rect x="50" y="110" width="86" height="20" rx="10" fill={C.green} />
            <text x="93" y="124" textAnchor="middle" fontSize="9" fill={C.navy} fontWeight="700" fontFamily="system-ui">✓ Setujui</text>
            <rect x="144" y="110" width="86" height="20" rx="10" fill="#fee2e2" />
            <text x="187" y="124" textAnchor="middle" fontSize="9" fill="#b91c1c" fontWeight="700" fontFamily="system-ui">✕ Tolak</text>
        </Card>
    </Base>
);

const AdminHistory = () => (
    <Base>
        <Card x="30" y="20" w={220} h={140}>
            <text x="140" y="42" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Riwayat Verifikasi</text>
            {[
                { label: 'Disetujui', badge: '#d1fae5', badgeText: '#166534' },
                { label: 'Disetujui', badge: '#d1fae5', badgeText: '#166534' },
                { label: 'Ditolak', badge: '#fee2e2', badgeText: '#991b1b' },
            ].map(({ label, badge, badgeText }, i) => (
                <g key={i}>
                    <rect x="50" y={50 + i * 28} width="180" height="22" rx="6" fill={C.light} />
                    <circle cx="66" cy={61 + i * 28} r="8" fill={C.green} />
                    <text x="66" y={64 + i * 28} textAnchor="middle" fontSize="7" fill={C.navy} fontFamily="system-ui">U</text>
                    <rect x="80" y={57 + i * 28} width="70" height="8" rx="4" fill={C.line} />
                    <rect x="162" y={57 + i * 28} width="54" height="16" rx="8" fill={badge} />
                    <text x="189" y={68 + i * 28} textAnchor="middle" fontSize="7" fill={badgeText} fontWeight="700" fontFamily="system-ui">{label}</text>
                </g>
            ))}
        </Card>
    </Base>
);

const AdminPoints = () => (
    <Base>
        <Card x="50" y="25" w={180} h={130}>
            <text x="140" y="48" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Input Poin Manual</text>
            <circle cx="140" cy="82" r="20" fill={C.light} stroke={C.green} strokeWidth="2" />
            <text x="140" y="78" textAnchor="middle" fontSize="9" fill={C.muted} fontFamily="system-ui">User</text>
            <text x="140" y="90" textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="700" fontFamily="system-ui">+5 pts</text>
            <rect x="72" y="112" width="44" height="18" rx="9" fill="#fee2e2" />
            <text x="94" y="124" textAnchor="middle" fontSize="12" fill="#b91c1c" fontWeight="700" fontFamily="system-ui">−</text>
            <rect x="164" y="112" width="44" height="18" rx="9" fill="#d1fae5" />
            <text x="186" y="124" textAnchor="middle" fontSize="12" fill="#166534" fontWeight="700" fontFamily="system-ui">+</text>
            <rect x="118" y="112" width="44" height="18" rx="4" fill={C.light} stroke={C.line} strokeWidth="1" />
            <text x="140" y="124" textAnchor="middle" fontSize="10" fill={C.navy} fontWeight="700" fontFamily="system-ui">5</text>
        </Card>
    </Base>
);

const AdminReport = () => (
    <Base>
        <Card x="30" y="20" w={220} h={140}>
            <text x="140" y="42" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Laporan Aktivitas Admin</text>
            {[70, 110, 90, 130].map((h, i) => (
                <rect key={i} x={58 + i * 46} y={150 - h} width="28" height={h - 40} rx="6" fill={i === 1 ? C.green : '#d1fae5'} opacity={0.8 + i * 0.04} />
            ))}
            <text x="72" y="150" textAnchor="middle" fontSize="7" fill={C.muted} fontFamily="system-ui">Sen</text>
            <text x="118" y="150" textAnchor="middle" fontSize="7" fill={C.muted} fontFamily="system-ui">Sel</text>
            <text x="164" y="150" textAnchor="middle" fontSize="7" fill={C.muted} fontFamily="system-ui">Rab</text>
            <text x="210" y="150" textAnchor="middle" fontSize="7" fill={C.muted} fontFamily="system-ui">Kam</text>
        </Card>
    </Base>
);

const AdminRules = () => (
    <Base>
        <Card x="30" y="20" w={220} h={140}>
            <text x="140" y="42" textAnchor="middle" fontSize="11" fill={C.navy} fontWeight="700" fontFamily="system-ui">Master Rules</text>
            {[
                'Hadir tepat waktu',
                'Seragam lengkap',
                'Absen digital',
            ].map((rule, i) => (
                <g key={i}>
                    <rect x="50" y={50 + i * 28} width="180" height="22" rx="6" fill={C.light} />
                    <rect x="58" y={58 + i * 28} width="80" height="8" rx="4" fill={i === 0 ? C.green : C.line} />
                    <text x="192" y={63 + i * 28} textAnchor="middle" fontSize="12" fill={C.green} fontWeight="700" fontFamily="system-ui">✎</text>
                    <text x="212" y={63 + i * 28} textAnchor="middle" fontSize="12" fill="#f9c9db" fontWeight="700" fontFamily="system-ui">✕</text>
                </g>
            ))}
            <rect x="50" y="134" width="180" height="18" rx="9" fill="#d1fae5" strokeDasharray="4 2" stroke={C.green} strokeWidth="1.5" fill-opacity="0.5" />
            <text x="140" y="146" textAnchor="middle" fontSize="9" fill={C.navy} fontFamily="system-ui">+ Tambah Aturan Baru</text>
        </Card>
    </Base>
);

/* ─── Map & export ─── */
const ILLUSTRATION_MAP = {
    'company-join-create': CompanyJoinCreate,
    'company-profile': CompanyProfile,
    'company-invite-code': CompanyInviteCode,
    'company-admin': CompanyAdmin,
    'company-join-code': CompanyJoinCode,
    'company-role': CompanyRole,
    'user-spotting': UserSpotting,
    'user-pick-violation': UserPickViolation,
    'user-submit': UserSubmit,
    'user-points': UserPoints,
    'user-leaderboard': UserLeaderboard,
    'admin-verify': AdminVerify,
    'admin-history': AdminHistory,
    'admin-points': AdminPoints,
    'admin-report': AdminReport,
    'admin-rules': AdminRules,
};

function TutorialIllustration({ name }) {
    const Component = ILLUSTRATION_MAP[name];
    if (!Component) return null;
    return (
        <div className="tutorial-illustration">
            <Component />
        </div>
    );
}

export default TutorialIllustration;
