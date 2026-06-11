/**
 * Tutorial content definitions for each page.
 *
 * Each step:
 *   id           – unique string identifier
 *   title        – step heading
 *   description  – short explanation shown below the illustration
 *   illustration – key used by TutorialIllustration to load the image
 *
 * Image files live at: public/images/tutorial/<key-mapped-filename>.png
 */

export const TUTORIAL_KEYS = {
    company: 'company_tutorial_completed',
    user:    'user_tutorial_completed',
    admin:   'admin_tutorial_completed',
};

/* ─────────────────────────────────────────
   TUTORIAL HALAMAN PERUSAHAAN  (5 langkah)
───────────────────────────────────────── */
export const companyTutorial = [
    {
        id: 'company-1',
        title: 'Bergabung atau Buat Perusahaan',
        description:
            'Kamu bisa membuat perusahaan baru atau bergabung dengan perusahaan yang sudah ada. ' +
            'Tekan tombol "+" di pojok kanan atas, lalu pilih "Buat Perusahaan" atau "Gabung Perusahaan".',
        illustration: 'company-join-create',
    },
    {
        id: 'company-2',
        title: 'Isi Profil Perusahaan',
        description:
            'Jika kamu membuat perusahaan baru, lengkapi nama perusahaan dan keterangan perusahaan ' +
            'agar mudah dikenali oleh seluruh anggota.',
        illustration: 'company-profile',
    },
    {
        id: 'company-3',
        title: 'Atur Kode Undangan',
        description:
            'Pilih jenis kode undangan: dibuat otomatis oleh sistem (Generate otomatis) atau ' +
            'diisi secara manual. Kode ini digunakan anggota lain untuk bergabung ke perusahaanmu.',
        illustration: 'company-invite-code',
    },
    {
        id: 'company-4',
        title: 'Kelola Admin Perusahaan',
        description:
            'Di tab "Manajemen Admin", kamu dapat menambah atau mengatur siapa saja yang menjadi admin ' +
            'perusahaan. Admin memiliki akses untuk mengelola laporan dan aturan.',
        illustration: 'company-admin',
    },
    {
        id: 'company-5',
        title: 'Bergabung dengan Kode Undangan',
        description:
            'Jika kamu ingin bergabung dengan perusahaan yang sudah ada, pilih "Gabung Perusahaan" ' +
            'lalu masukkan kode undangan yang diberikan oleh admin perusahaan.',
        illustration: 'company-join-code',
    },
];

/* ─────────────────────────────────────────
   TUTORIAL HALAMAN USER  (5 langkah)
───────────────────────────────────────── */
export const userTutorial = [
    {
        id: 'user-1',
        title: 'Mulai Spotting',
        description:
            'Kamu bisa melaporkan rekan yang tidak tertib dengan menekan tombol "Mulai Spotting" ' +
            'di halaman Beranda. Laporan akan dikirim ke admin untuk diverifikasi.',
        illustration: 'user-spotting',
    },
    {
        id: 'user-2',
        title: 'Pilih Teman & Jenis Pelanggaran',
        description:
            'Pilih teman yang ingin dilaporkan dari daftar, lalu tentukan jenis pelanggaran atau ' +
            'jenis lupa yang sesuai. Tambahkan catatan opsional jika diperlukan.',
        illustration: 'user-pick-violation',
    },
    {
        id: 'user-3',
        title: 'Kirim & Tunggu Verifikasi',
        description:
            'Setelah mengisi laporan, tekan tombol "Kirim Spot! +1". ' +
            'Laporan akan menunggu verifikasi dari admin sebelum poin diproses.',
        illustration: 'user-submit',
    },
    {
        id: 'user-4',
        title: 'Sistem Poin XP',
        description:
            'Jika laporan disetujui admin: pelapor mendapatkan +1 XP, sedangkan user yang ' +
            'dilaporkan mendapatkan -1 XP. Poin dihitung setelah verifikasi admin selesai.',
        illustration: 'user-points',
    },
    {
        id: 'user-5',
        title: 'Lihat Leaderboard',
        description:
            'Pantau perkembangan poin seluruh anggota perusahaan di modul Leaderboard. ' +
            'Kamu bisa memfilter berdasarkan periode, departemen, atau urutan nilai.',
        illustration: 'user-leaderboard',
    },
];

/* ─────────────────────────────────────────
   TUTORIAL HALAMAN ADMIN  (5 langkah)
───────────────────────────────────────── */
export const adminTutorial = [
    {
        id: 'admin-1',
        title: 'Verifikasi Laporan',
        description:
            'Sebagai admin, kamu dapat melakukan verifikasi laporan yang diajukan oleh anggota perusahaan. ' +
            'Tekan "Verify" untuk menyetujui atau "Reject" untuk menolak laporan.',
        illustration: 'admin-verify',
    },
    {
        id: 'admin-2',
        title: 'Riwayat Verifikasi',
        description:
            'Setelah melakukan approve atau reject, kamu bisa melihat seluruh riwayat verifikasi ' +
            'di modul "Riwayat Verifikasi" untuk memantau semua aktivitas laporan.',
        illustration: 'admin-history',
    },
    {
        id: 'admin-3',
        title: 'Input Poin Manual',
        description:
            'Pada modul Admin, tersedia fitur "Input Poin Manual" sehingga kamu bisa menambahkan ' +
            'atau mengurangi poin anggota secara langsung jika diperlukan.',
        illustration: 'admin-points',
    },
    {
        id: 'admin-4',
        title: 'Laporan Aktivitas Admin',
        description:
            'Lihat laporan aktivitas admin yang menampilkan jumlah spotting terverifikasi dan ' +
            'user baru yang bergabung berdasarkan periode yang dipilih.',
        illustration: 'admin-report',
    },
    {
        id: 'admin-5',
        title: 'Master Rules',
        description:
            'Pada fitur Master Rules, kamu bisa menambahkan, mengedit, atau menghapus aturan ' +
            'yang berlaku di perusahaan. Rule yang dihapus bisa di-restore dalam 30 hari.',
        illustration: 'admin-rules',
    },
];

export const TUTORIALS = {
    company: companyTutorial,
    user:    userTutorial,
    admin:   adminTutorial,
};
