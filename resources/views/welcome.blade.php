<!doctype html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>One Day One New Behavior</title>
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700,800" rel="stylesheet" />
    <style>
        :root {
            --ink: #1a3630;
            --body: #2f4741;
            --muted: rgba(26, 54, 48, 0.68);
            --line: rgba(26, 54, 48, 0.16);
            --green: #82eda6;
            --cyan: #abf0f9;
            --pink: #f9c9db;
            --blue: #2563eb;
            --paper: #ffffff;
            --soft: #f6faf9;
        }

        * {
            box-sizing: border-box;
        }

        html {
            scroll-behavior: smooth;
        }

        body {
            margin: 0;
            background: var(--soft);
            color: var(--ink);
            font-family: "Instrument Sans", ui-sans-serif, system-ui, sans-serif;
        }

        a {
            color: inherit;
            text-decoration: none;
        }

        .landing-shell {
            min-height: 100vh;
            overflow: hidden;
        }

        .landing-nav {
            position: sticky;
            top: 0;
            z-index: 10;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 20px;
            padding: 18px clamp(20px, 5vw, 72px);
            background: rgba(246, 250, 249, 0.9);
            border-bottom: 1px solid var(--line);
            backdrop-filter: blur(14px);
        }

        .brand {
            display: inline-flex;
            align-items: center;
            gap: 12px;
            font-weight: 800;
        }

        .brand-mark {
            width: 38px;
            height: 38px;
            display: grid;
            place-items: center;
            border: 2px solid var(--ink);
            border-radius: 10px;
            background: var(--green);
            color: var(--ink);
            font-weight: 900;
        }

        .nav-links {
            display: flex;
            align-items: center;
            gap: 22px;
            color: var(--body);
            font-size: 14px;
            font-weight: 700;
        }

        .nav-cta,
        .primary-cta,
        .secondary-cta {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 44px;
            border-radius: 12px;
            font-weight: 800;
            transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .nav-cta,
        .primary-cta {
            border: 2px solid var(--ink);
            background: var(--ink);
            color: #ffffff;
            box-shadow: 0 10px 22px rgba(26, 54, 48, 0.18);
        }

        .nav-cta {
            padding: 0 18px;
        }

        .primary-cta,
        .secondary-cta {
            padding: 0 22px;
        }

        .secondary-cta {
            border: 2px solid var(--ink);
            background: #ffffff;
            color: var(--ink);
        }

        .nav-cta:hover,
        .primary-cta:hover,
        .secondary-cta:hover {
            transform: translateY(-2px);
        }

        .hero {
            min-height: calc(100vh - 75px);
            display: grid;
            grid-template-columns: minmax(0, 1.02fr) minmax(360px, 0.98fr);
            align-items: center;
            gap: clamp(32px, 5vw, 72px);
            padding: clamp(48px, 7vw, 94px) clamp(20px, 5vw, 72px) 44px;
        }

        .hero-copy {
            max-width: 720px;
        }

        .eyebrow {
            width: fit-content;
            margin-bottom: 18px;
            padding: 8px 12px;
            border: 2px solid var(--ink);
            border-radius: 999px;
            background: var(--green);
            font-size: 13px;
            font-weight: 800;
        }

        h1 {
            margin: 0;
            max-width: 680px;
            font-size: clamp(42px, 6vw, 76px);
            line-height: 0.98;
            letter-spacing: 0;
        }

        .hero-copy p {
            max-width: 590px;
            margin: 22px 0 0;
            color: var(--body);
            font-size: 18px;
            line-height: 1.7;
        }

        .hero-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 14px;
            margin-top: 32px;
        }

        .hero-stats {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
            max-width: 560px;
            margin-top: 38px;
        }

        .hero-stat {
            min-height: 94px;
            padding: 16px;
            border: 2px solid var(--ink);
            border-radius: 16px;
            background: #ffffff;
        }

        .hero-stat strong {
            display: block;
            font-size: 24px;
            line-height: 1;
        }

        .hero-stat span {
            display: block;
            margin-top: 8px;
            color: var(--muted);
            font-size: 13px;
            font-weight: 700;
            line-height: 1.35;
        }

        .product-preview {
            position: relative;
            align-self: stretch;
            min-height: 560px;
            display: grid;
            place-items: center;
        }

        .dashboard-frame {
            width: min(100%, 560px);
            border: 2px solid var(--ink);
            border-radius: 22px;
            background: #ffffff;
            box-shadow: 18px 18px 0 var(--green), 0 24px 60px rgba(26, 54, 48, 0.16);
            overflow: hidden;
        }

        .frame-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 16px;
            border-bottom: 1px solid var(--line);
            background: #ffffff;
        }

        .frame-dots {
            display: flex;
            gap: 7px;
        }

        .frame-dots span {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            border: 1px solid var(--ink);
            background: var(--pink);
        }

        .frame-dots span:nth-child(2) {
            background: var(--cyan);
        }

        .frame-dots span:nth-child(3) {
            background: var(--green);
        }

        .frame-pill {
            width: 120px;
            height: 12px;
            border-radius: 999px;
            background: #e2e8f0;
        }

        .frame-body {
            display: grid;
            grid-template-columns: 150px 1fr;
            min-height: 420px;
        }

        .preview-sidebar {
            padding: 18px 14px;
            background: var(--ink);
            color: #ffffff;
        }

        .preview-sidebar strong {
            display: block;
            margin-bottom: 18px;
            font-size: 13px;
            line-height: 1.4;
        }

        .preview-nav-item {
            height: 34px;
            margin-bottom: 10px;
            border-radius: 10px;
            background: rgba(255, 255, 255, 0.12);
        }

        .preview-nav-item.active {
            background: var(--green);
        }

        .preview-content {
            display: grid;
            gap: 14px;
            padding: 18px;
            background: #f8fafc;
        }

        .preview-hero-card,
        .preview-card {
            border: 2px solid var(--ink);
            border-radius: 16px;
            background: #ffffff;
        }

        .preview-hero-card {
            min-height: 120px;
            padding: 18px;
            background: linear-gradient(135deg, var(--green), var(--cyan));
        }

        .preview-line {
            height: 14px;
            margin-bottom: 12px;
            border-radius: 999px;
            background: rgba(26, 54, 48, 0.22);
        }

        .preview-line.short {
            width: 58%;
        }

        .preview-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
        }

        .preview-card {
            min-height: 92px;
            padding: 14px;
        }

        .section {
            padding: 78px clamp(20px, 5vw, 72px);
        }

        .section-title {
            max-width: 780px;
            margin: 0 0 28px;
            font-size: clamp(30px, 4vw, 48px);
            line-height: 1.08;
        }

        .section-lead {
            max-width: 700px;
            margin: -12px 0 34px;
            color: var(--body);
            font-size: 17px;
            line-height: 1.7;
        }

        .feature-grid,
        .audience-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 16px;
        }

        .feature-card,
        .audience-card,
        .step-card {
            border: 2px solid var(--ink);
            border-radius: 18px;
            background: #ffffff;
            padding: 22px;
            box-shadow: 8px 8px 0 rgba(130, 237, 166, 0.55);
        }

        .feature-card strong,
        .audience-card strong,
        .step-card strong {
            display: block;
            margin-bottom: 10px;
            font-size: 18px;
        }

        .feature-card p,
        .audience-card p,
        .step-card p {
            margin: 0;
            color: var(--body);
            font-size: 14px;
            line-height: 1.65;
        }

        .steps {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 16px;
            counter-reset: steps;
        }

        .step-card {
            position: relative;
            min-height: 190px;
        }

        .step-card::before {
            counter-increment: steps;
            content: counter(steps);
            display: grid;
            place-items: center;
            width: 42px;
            height: 42px;
            margin-bottom: 16px;
            border: 2px solid var(--ink);
            border-radius: 12px;
            background: var(--cyan);
            font-weight: 900;
        }

        .audience-card.user {
            background: #ffffff;
        }

        .audience-card.admin {
            background: #f0fdfa;
        }

        .quote-band {
            margin: 0 clamp(20px, 5vw, 72px);
            padding: clamp(34px, 6vw, 64px);
            border: 2px solid var(--ink);
            border-radius: 24px;
            background: var(--ink);
            color: #ffffff;
        }

        .quote-band h2 {
            max-width: 940px;
            margin: 0;
            font-size: clamp(30px, 4vw, 54px);
            line-height: 1.08;
        }

        .quote-band p {
            max-width: 760px;
            margin: 18px 0 0;
            color: rgba(255, 255, 255, 0.78);
            font-size: 17px;
            line-height: 1.7;
        }

        .final-cta {
            text-align: center;
        }

        .final-cta h2 {
            margin-inline: auto;
        }

        .final-cta p {
            margin-inline: auto;
        }

        footer {
            padding: 26px clamp(20px, 5vw, 72px);
            border-top: 1px solid var(--line);
            color: var(--muted);
            font-size: 13px;
            font-weight: 700;
        }

        @media (max-width: 960px) {
            .hero,
            .feature-grid,
            .audience-grid,
            .steps {
                grid-template-columns: 1fr;
            }

            .product-preview {
                min-height: auto;
            }

            .dashboard-frame {
                box-shadow: 10px 10px 0 var(--green), 0 18px 40px rgba(26, 54, 48, 0.14);
            }
        }

        @media (max-width: 680px) {
            .landing-nav {
                align-items: flex-start;
                flex-direction: column;
            }

            .nav-links {
                width: 100%;
                justify-content: space-between;
                gap: 10px;
                overflow-x: auto;
            }

            .hero {
                padding-top: 34px;
            }

            .hero-stats,
            .preview-grid {
                grid-template-columns: 1fr;
            }

            .frame-body {
                grid-template-columns: 1fr;
            }

            .preview-sidebar {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="landing-shell">
        <nav class="landing-nav">
            <a href="/" class="brand">
                <span class="brand-mark">1D</span>
                <span>One Day One New Behavior</span>
            </a>
            <div class="nav-links">
                <a href="#cara-kerja">Cara Kerja</a>
                <a href="#fitur">Fitur</a>
                <a href="#role">User & Admin</a>
                <a href="/login" class="nav-cta">Masuk</a>
            </div>
        </nav>

        <main>
            <section class="hero">
                <div class="hero-copy">
                    <div class="eyebrow">Platform budaya kerja harian</div>
                    <h1>Bangun budaya baik, satu perilaku setiap hari.</h1>
                    <p>
                        1D1NB membantu perusahaan mencatat, memverifikasi, dan memantau kebiasaan positif maupun pelanggaran kecil secara ringan, transparan, dan terukur.
                    </p>
                    <div class="hero-actions">
                        <a href="/login" class="primary-cta">Mulai Sekarang</a>
                        <a href="/login" class="secondary-cta">Gabung Perusahaan</a>
                    </div>
                    <div class="hero-stats">
                        <div class="hero-stat">
                            <strong>01</strong>
                            <span>Buat atau gabung perusahaan</span>
                        </div>
                        <div class="hero-stat">
                            <strong>02</strong>
                            <span>Spot perilaku harian</span>
                        </div>
                        <div class="hero-stat">
                            <strong>03</strong>
                            <span>Admin verifikasi poin</span>
                        </div>
                    </div>
                </div>

                <div class="product-preview" aria-label="Preview aplikasi 1D1NB">
                    <div class="dashboard-frame">
                        <div class="frame-top">
                            <div class="frame-dots"><span></span><span></span><span></span></div>
                            <div class="frame-pill"></div>
                        </div>
                        <div class="frame-body">
                            <aside class="preview-sidebar">
                                <strong>1D1NB Dashboard</strong>
                                <div class="preview-nav-item active"></div>
                                <div class="preview-nav-item"></div>
                                <div class="preview-nav-item"></div>
                                <div class="preview-nav-item"></div>
                            </aside>
                            <div class="preview-content">
                                <div class="preview-hero-card">
                                    <div class="preview-line"></div>
                                    <div class="preview-line short"></div>
                                </div>
                                <div class="preview-grid">
                                    <div class="preview-card">
                                        <div class="preview-line"></div>
                                        <div class="preview-line short"></div>
                                    </div>
                                    <div class="preview-card">
                                        <div class="preview-line"></div>
                                        <div class="preview-line short"></div>
                                    </div>
                                </div>
                                <div class="preview-card">
                                    <div class="preview-line"></div>
                                    <div class="preview-line short"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="section" id="cara-kerja">
                <h2 class="section-title">Cara kerja yang mudah dipakai setiap hari.</h2>
                <p class="section-lead">Alurnya dibuat ringkas agar user tidak merasa terbebani dan admin tetap mendapatkan data yang rapi.</p>
                <div class="steps">
                    <div class="step-card">
                        <strong>Masuk ke perusahaan</strong>
                        <p>Buat perusahaan baru atau gunakan kode undangan aktif untuk bergabung dengan perusahaan yang sudah ada.</p>
                    </div>
                    <div class="step-card">
                        <strong>Laporkan perilaku</strong>
                        <p>User melakukan spotting perilaku sesuai aturan perusahaan, lengkap dengan konteks yang dibutuhkan.</p>
                    </div>
                    <div class="step-card">
                        <strong>Verifikasi dan ukur</strong>
                        <p>Admin memverifikasi laporan, poin diperbarui, lalu data bisa dilihat lewat leaderboard dan laporan.</p>
                    </div>
                </div>
            </section>

            <section class="section" id="fitur">
                <h2 class="section-title">Fitur inti untuk budaya perusahaan yang lebih konsisten.</h2>
                <div class="feature-grid">
                    <div class="feature-card">
                        <strong>Multi perusahaan</strong>
                        <p>Satu akun dapat bergabung ke beberapa perusahaan dengan role yang berbeda.</p>
                    </div>
                    <div class="feature-card">
                        <strong>Kode undangan</strong>
                        <p>Admin dapat mengatur kode undangan otomatis atau manual untuk mengontrol akses anggota.</p>
                    </div>
                    <div class="feature-card">
                        <strong>Spotting perilaku</strong>
                        <p>User dapat melaporkan aktivitas harian yang perlu dihargai atau ditindaklanjuti.</p>
                    </div>
                    <div class="feature-card">
                        <strong>Verifikasi admin</strong>
                        <p>Setiap laporan dicek terlebih dahulu agar data poin tetap adil dan terpercaya.</p>
                    </div>
                    <div class="feature-card">
                        <strong>Leaderboard</strong>
                        <p>Anggota dapat melihat progres dan peringkat sebagai dorongan kebiasaan positif.</p>
                    </div>
                    <div class="feature-card">
                        <strong>Export laporan</strong>
                        <p>Admin dapat menyimpan rekap aktivitas sebagai dokumentasi perusahaan.</p>
                    </div>
                </div>
            </section>

            <section class="quote-band">
                <h2>Budaya bukan dibentuk dari poster di dinding, tapi dari kebiasaan kecil yang diulang setiap hari.</h2>
                <p>1D1NB memberi tempat untuk mencatat, melihat, dan memperbaiki kebiasaan itu bersama-sama.</p>
            </section>

            <section class="section" id="role">
                <h2 class="section-title">Pengalaman berbeda untuk user dan admin.</h2>
                <div class="audience-grid">
                    <div class="audience-card user">
                        <strong>Untuk User</strong>
                        <p>Masuk ke perusahaan, kirim spotting, lihat leaderboard, cek profil, dan pantau riwayat aktivitas pribadi.</p>
                    </div>
                    <div class="audience-card admin">
                        <strong>Untuk Admin</strong>
                        <p>Verifikasi laporan, kelola aturan, pantau data user, export laporan, dan atur profil perusahaan.</p>
                    </div>
                    <div class="audience-card">
                        <strong>Untuk Tim</strong>
                        <p>Membangun kebiasaan baik dengan sistem yang transparan, ringan, dan bisa dipakai berulang.</p>
                    </div>
                </div>
            </section>

            <section class="section final-cta">
                <h2 class="section-title">Mulai bangun budaya tim hari ini.</h2>
                <p class="section-lead">Buat perusahaan, bagikan kode undangan, lalu biarkan kebiasaan baik mulai tercatat.</p>
                <div class="hero-actions" style="justify-content: center;">
                    <a href="/login" class="primary-cta">Buat Perusahaan</a>
                    <a href="/login" class="secondary-cta">Masuk dengan Kode Undangan</a>
                </div>
            </section>
        </main>

        <footer>
            One Day One New Behavior - sistem kecil untuk kebiasaan yang berdampak besar.
        </footer>
    </div>
</body>
</html>
