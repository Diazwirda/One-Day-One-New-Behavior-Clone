/**
 * Tutorial content definitions for each page.
 * Each step has: title, description, and an illustrationKey (used to render SVG illustration).
 */

export const TUTORIAL_KEYS = {
    company: 'company_tutorial_completed',
    user: 'user_tutorial_completed',
    admin: 'admin_tutorial_completed',
};

export const companyTutorial = [
    {
        id: 'company-1',
        title: 'Bergabung atau Buat Perusahaan',
        description:
            'Kamu bisa membuat perusahaan baru atau bergabung dengan perusahaan yang sudah ada. Pilih salah satu sesuai kebutuhanmu.',
        illustration: 'company-join-create',
    },
    {
        id: 'company-2',
        title: 'Isi Profil Perusahaan',
        description:
            'Jika kamu membuat perusahaan baru, lengkapi profil perusahaan seperti nama perusahaan dan deskripsi agar mudah dikenali anggota.',
        illustration: 'company-profile',
    },
    {
        id: 'company-3',
        title: 'Atur Kode Undangan',
        description:
            'Kamu dapat memilih kode undangan yang dibuat otomatis oleh sistem, atau mengisinya secara manual sesuai keinginanmu.',
        illustration: 'company-invite-code',
    },
    {
        id: 'company-4',
        title: 'Kelola Admin Perusahaan',
        description:
            'Kamu dapat mengatur siapa saja yang menjadi admin perusahaan. Admin memiliki akses untuk mengelola laporan dan aturan.',
        illustration: 'company-admin',
    },
    {
        id: 'company-5',
        title: 'Bergabung dengan Kode Undangan',
        description:
            'Jika kamu ingin bergabung dengan perusahaan yang sudah ada, masukkan kode undangan yang diberikan oleh admin perusahaan.',
        illustration: 'company-join-code',
    },
    {
        id: 'company-6',
        title: 'Role Otomatis Saat Bergabung',
        description:
            'Ketika bergabung menggunakan kode undangan, kamu otomatis mendapatkan role biasa. Admin perusahaan dapat mengubah role-mu jika diperlukan.',
        illustration: 'company-role',
    },
];

export const userTutorial = [
    {
        id: 'user-1',
        title: 'Mulai Spotting',
        description:
            'Kamu bisa melaporkan rekan yang tidak tertib dengan menekan tombol "Mulai Spotting" di halaman utama. Laporan akan dikirim ke admin untuk diverifikasi.',
        illustration: 'user-spotting',
    },
    {
        id: 'user-2',
        title: 'Pilih Teman & Jenis Pelanggaran',
        description:
            'Setelah menekan Mulai Spotting, pilih teman yang ingin dilaporkan, lalu pilih jenis pelanggaran atau jenis lupa yang sesuai.',
        illustration: 'user-pick-violation',
    },
    {
        id: 'user-3',
        title: 'Kirim & Tunggu Verifikasi',
        description:
            'Setelah mengisi laporan, tekan tombol kirim. Laporan akan menunggu verifikasi dari admin sebelum poin diproses.',
        illustration: 'user-submit',
    },
    {
        id: 'user-4',
        title: 'Sistem Poin',
        description:
            'Jika laporan disetujui oleh admin, pelapor mendapatkan +1 XP. Sedangkan user yang dilaporkan akan mendapatkan pengurangan -1 poin.',
        illustration: 'user-points',
    },
    {
        id: 'user-5',
        title: 'Lihat Leaderboard',
        description:
            'Kamu bisa melihat poin seluruh anggota perusahaan pada modul Leaderboard. Pantau perkembangan poinmu dan bandingkan dengan rekan-rekan lainnya.',
        illustration: 'user-leaderboard',
    },
];

export const adminTutorial = [
    {
        id: 'admin-1',
        title: 'Verifikasi Laporan',
        description:
            'Sebagai admin, kamu dapat melakukan verifikasi laporan yang diajukan oleh anggota perusahaan. Setujui atau tolak laporan sesuai bukti yang ada.',
        illustration: 'admin-verify',
    },
    {
        id: 'admin-2',
        title: 'Riwayat Verifikasi',
        description:
            'Setelah melakukan approve atau reject, kamu bisa melihat seluruh riwayat verifikasi di modul Riwayat Verifikasi untuk memantau aktivitas laporan.',
        illustration: 'admin-history',
    },
    {
        id: 'admin-3',
        title: 'Input Poin Manual',
        description:
            'Pada modul Admin, tersedia fitur input poin manual sehingga kamu bisa menambahkan atau mengurangi poin anggota secara langsung jika diperlukan.',
        illustration: 'admin-points',
    },
    {
        id: 'admin-4',
        title: 'Laporan Aktivitas Admin',
        description:
            'Kamu dapat melihat laporan aktivitas admin untuk memantau semua tindakan yang telah dilakukan dalam perusahaan.',
        illustration: 'admin-report',
    },
    {
        id: 'admin-5',
        title: 'Master Rules',
        description:
            'Pada fitur Master Rules, kamu bisa menambahkan, mengedit, atau menghapus aturan yang berlaku di perusahaan sesuai kebutuhan.',
        illustration: 'admin-rules',
    },
];

export const TUTORIALS = {
    company: companyTutorial,
    user: userTutorial,
    admin: adminTutorial,
};
