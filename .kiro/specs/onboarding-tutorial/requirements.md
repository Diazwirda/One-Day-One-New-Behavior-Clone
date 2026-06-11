# Requirements Document

## Introduction

Fitur Onboarding Tutorial adalah sistem panduan interaktif yang membantu user baru memahami cara menggunakan aplikasi One Day One Behavior. Tutorial ditampilkan dalam bentuk popup/modal step-by-step yang disesuaikan dengan halaman yang diakses user (Company, User, Admin). Setiap tutorial hanya muncul sekali per halaman untuk setiap user, dan status penyelesaian disimpan di database untuk mencegah tutorial muncul kembali.

## Glossary

- **Tutorial_System**: Sistem yang menampilkan panduan interaktif kepada user baru
- **Tutorial_Modal**: Popup/modal yang menampilkan konten tutorial step-by-step
- **Confirmation_Modal**: Popup konfirmasi yang menanyakan apakah user ingin mengikuti tutorial
- **Tutorial_Step**: Satu langkah dalam tutorial yang berisi judul, deskripsi, dan gambar
- **Tutorial_Status**: Status penyelesaian tutorial yang disimpan per user per halaman
- **Company_Page**: Halaman yang menampilkan fitur manajemen perusahaan/room
- **User_Page**: Halaman yang menampilkan fitur pelaporan pelanggaran (spotting)
- **Admin_Page**: Halaman yang menampilkan fitur verifikasi dan manajemen admin
- **New_User**: User yang belum menyelesaikan tutorial untuk halaman tertentu
- **Tutorial_Content**: Konten tutorial yang berisi judul, deskripsi, dan gambar untuk setiap step
- **Navigation_Buttons**: Tombol navigasi tutorial (Sebelumnya, Selanjutnya, Selesai)
- **Database_Fields**: Field di database untuk menyimpan status tutorial (company_tutorial_completed, user_tutorial_completed, admin_tutorial_completed)

## Requirements

### Requirement 1: Tampilkan Konfirmasi Tutorial untuk User Baru

**User Story:** Sebagai user baru, saya ingin ditanya apakah saya ingin mengikuti tutorial, sehingga saya dapat memilih untuk mempelajari aplikasi atau melewatinya.

#### Acceptance Criteria

1. WHEN a New_User mengakses Company_Page untuk pertama kali, THE Tutorial_System SHALL menampilkan Confirmation_Modal
2. WHEN a New_User mengakses User_Page untuk pertama kali, THE Tutorial_System SHALL menampilkan Confirmation_Modal
3. WHEN a New_User dengan role admin mengakses Admin_Page untuk pertama kali, THE Tutorial_System SHALL menampilkan Confirmation_Modal
4. THE Confirmation_Modal SHALL menampilkan teks "Apakah kamu ingin mengikuti tutorial halaman ini?"
5. THE Confirmation_Modal SHALL menampilkan tombol "Ya, mulai tutorial"
6. THE Confirmation_Modal SHALL menampilkan tombol "Tidak, lewati"

### Requirement 2: Tangani Pilihan User pada Konfirmasi Tutorial

**User Story:** Sebagai user, saya ingin pilihan saya pada konfirmasi tutorial dihormati, sehingga saya dapat memulai atau melewati tutorial sesuai keinginan.

#### Acceptance Criteria

1. WHEN user memilih "Ya, mulai tutorial" di Confirmation_Modal, THE Tutorial_System SHALL menutup Confirmation_Modal dan menampilkan Tutorial_Modal dengan step pertama
2. WHEN user memilih "Tidak, lewati" di Confirmation_Modal, THE Tutorial_System SHALL menutup Confirmation_Modal
3. WHEN user memilih "Tidak, lewati" di Confirmation_Modal, THE Tutorial_System SHALL menyimpan status tutorial sebagai selesai di Database_Fields yang sesuai
4. WHEN user memilih "Ya, mulai tutorial" di Company_Page, THE Tutorial_System SHALL menampilkan Tutorial_Content untuk Company_Page
5. WHEN user memilih "Ya, mulai tutorial" di User_Page, THE Tutorial_System SHALL menampilkan Tutorial_Content untuk User_Page
6. WHEN user memilih "Ya, mulai tutorial" di Admin_Page, THE Tutorial_System SHALL menampilkan Tutorial_Content untuk Admin_Page

### Requirement 3: Tampilkan Tutorial Step-by-Step

**User Story:** Sebagai user yang mengikuti tutorial, saya ingin melihat tutorial dalam langkah-langkah yang terstruktur, sehingga saya dapat memahami fitur aplikasi secara bertahap.

#### Acceptance Criteria

1. THE Tutorial_Modal SHALL menampilkan satu Tutorial_Step pada satu waktu
2. THE Tutorial_Step SHALL menampilkan judul
3. THE Tutorial_Step SHALL menampilkan deskripsi
4. THE Tutorial_Step SHALL menampilkan gambar atau ilustrasi
5. THE Tutorial_Modal SHALL menampilkan Navigation_Buttons
6. THE Tutorial_Modal SHALL menampilkan indikator progress step saat ini (contoh: "Step 1 dari 6")

### Requirement 4: Navigasi Tutorial

**User Story:** Sebagai user yang mengikuti tutorial, saya ingin dapat bernavigasi antar langkah tutorial, sehingga saya dapat maju, mundur, atau menyelesaikan tutorial.

#### Acceptance Criteria

1. WHEN user berada di step pertama, THE Tutorial_Modal SHALL menampilkan tombol "Selanjutnya"
2. WHEN user berada di step kedua atau lebih, THE Tutorial_Modal SHALL menampilkan tombol "Sebelumnya"
3. WHEN user berada di step terakhir, THE Tutorial_Modal SHALL menampilkan tombol "Selesai" sebagai pengganti tombol "Selanjutnya"
4. WHEN user menekan tombol "Selanjutnya", THE Tutorial_System SHALL menampilkan Tutorial_Step berikutnya
5. WHEN user menekan tombol "Sebelumnya", THE Tutorial_System SHALL menampilkan Tutorial_Step sebelumnya
6. WHEN user menekan tombol "Selesai", THE Tutorial_System SHALL menutup Tutorial_Modal dan menyimpan status tutorial sebagai selesai

### Requirement 5: Simpan Status Penyelesaian Tutorial

**User Story:** Sebagai user yang telah menyelesaikan atau melewati tutorial, saya tidak ingin tutorial muncul lagi, sehingga saya tidak terganggu saat menggunakan aplikasi.

#### Acceptance Criteria

1. WHEN user menyelesaikan tutorial Company_Page, THE Tutorial_System SHALL menyimpan nilai true ke field company_tutorial_completed di database untuk user tersebut
2. WHEN user menyelesaikan tutorial User_Page, THE Tutorial_System SHALL menyimpan nilai true ke field user_tutorial_completed di database untuk user tersebut
3. WHEN user menyelesaikan tutorial Admin_Page, THE Tutorial_System SHALL menyimpan nilai true ke field admin_tutorial_completed di database untuk user tersebut
4. WHEN user melewati tutorial dengan tombol "Tidak, lewati", THE Tutorial_System SHALL menyimpan status tutorial sebagai selesai di Database_Fields yang sesuai
5. WHEN user dengan company_tutorial_completed bernilai true mengakses Company_Page, THE Tutorial_System SHALL tidak menampilkan Confirmation_Modal atau Tutorial_Modal
6. WHEN user dengan user_tutorial_completed bernilai true mengakses User_Page, THE Tutorial_System SHALL tidak menampilkan Confirmation_Modal atau Tutorial_Modal
7. WHEN user dengan admin_tutorial_completed bernilai true mengakses Admin_Page, THE Tutorial_System SHALL tidak menampilkan Confirmation_Modal atau Tutorial_Modal

### Requirement 6: Konten Tutorial Company Page

**User Story:** Sebagai user baru di Company Page, saya ingin memahami cara membuat dan bergabung dengan perusahaan, sehingga saya dapat mulai menggunakan aplikasi.

#### Acceptance Criteria

1. THE Tutorial_Content untuk Company_Page SHALL berisi step tentang membuat perusahaan baru atau bergabung dengan yang sudah ada
2. THE Tutorial_Content untuk Company_Page SHALL berisi step tentang mengisi profil perusahaan (nama, deskripsi)
3. THE Tutorial_Content untuk Company_Page SHALL berisi step tentang memilih kode undangan (otomatis atau manual)
4. THE Tutorial_Content untuk Company_Page SHALL berisi step tentang mengatur admin perusahaan
5. THE Tutorial_Content untuk Company_Page SHALL berisi step tentang cara bergabung dengan kode undangan
6. THE Tutorial_Content untuk Company_Page SHALL berisi step tentang informasi bahwa user yang bergabung otomatis mendapat role biasa

### Requirement 7: Konten Tutorial User Page

**User Story:** Sebagai user baru di User Page, saya ingin memahami cara melaporkan pelanggaran rekan, sehingga saya dapat berkontribusi dalam sistem poin perusahaan.

#### Acceptance Criteria

1. THE Tutorial_Content untuk User_Page SHALL berisi step tentang cara melaporkan rekan dengan tombol "Mulai Spotting"
2. THE Tutorial_Content untuk User_Page SHALL berisi step tentang memilih teman dan jenis pelanggaran atau lupa
3. THE Tutorial_Content untuk User_Page SHALL berisi step tentang mengirim laporan dan menunggu verifikasi admin
4. THE Tutorial_Content untuk User_Page SHALL berisi step tentang informasi bahwa pelapor mendapat +1 XP jika laporan disetujui
5. THE Tutorial_Content untuk User_Page SHALL berisi step tentang informasi bahwa pelanggar mendapat -1 poin jika laporan disetujui
6. THE Tutorial_Content untuk User_Page SHALL berisi step tentang cara melihat poin di Leaderboard

### Requirement 8: Konten Tutorial Admin Page

**User Story:** Sebagai admin baru di Admin Page, saya ingin memahami tugas dan fitur admin, sehingga saya dapat mengelola sistem dengan baik.

#### Acceptance Criteria

1. THE Tutorial_Content untuk Admin_Page SHALL berisi step tentang cara memverifikasi laporan dari user
2. THE Tutorial_Content untuk Admin_Page SHALL berisi step tentang cara melihat riwayat verifikasi (approve/reject)
3. THE Tutorial_Content untuk Admin_Page SHALL berisi step tentang cara melakukan input poin manual
4. THE Tutorial_Content untuk Admin_Page SHALL berisi step tentang cara melihat laporan aktivitas admin
5. THE Tutorial_Content untuk Admin_Page SHALL berisi step tentang cara mengelola Master Rules (tambah, edit, hapus aturan)

### Requirement 9: Batasan Akses Tutorial Admin

**User Story:** Sebagai system developer, saya ingin memastikan hanya admin yang dapat melihat tutorial admin, sehingga user biasa tidak melihat fitur yang tidak relevan.

#### Acceptance Criteria

1. WHEN user dengan role admin mengakses Admin_Page untuk pertama kali, THE Tutorial_System SHALL memeriksa status admin_tutorial_completed
2. WHEN user tanpa role admin mengakses Admin_Page, THE Tutorial_System SHALL tidak menampilkan tutorial admin
3. WHEN admin menyelesaikan tutorial Admin_Page, THE Tutorial_System SHALL menyimpan nilai true ke field admin_tutorial_completed

### Requirement 10: Independensi Tutorial Per Halaman

**User Story:** Sebagai user, saya ingin tutorial setiap halaman bersifat independen, sehingga saya dapat menyelesaikan tutorial satu halaman tanpa mempengaruhi halaman lain.

#### Acceptance Criteria

1. WHEN user menyelesaikan tutorial Company_Page, THE Tutorial_System SHALL tetap menampilkan tutorial di User_Page jika belum diselesaikan
2. WHEN user menyelesaikan tutorial User_Page, THE Tutorial_System SHALL tetap menampilkan tutorial di Admin_Page jika user adalah admin dan belum diselesaikan
3. WHEN user menyelesaikan tutorial Admin_Page, THE Tutorial_System SHALL tetap menampilkan tutorial di Company_Page jika belum diselesaikan
4. THE Tutorial_System SHALL melacak status penyelesaian tutorial secara terpisah untuk Company_Page, User_Page, dan Admin_Page

### Requirement 11: Desain Konsisten dengan UI Aplikasi

**User Story:** Sebagai user, saya ingin tutorial terlihat natural dan konsisten dengan desain aplikasi, sehingga pengalaman saya menggunakan aplikasi tetap seamless.

#### Acceptance Criteria

1. THE Tutorial_Modal SHALL menggunakan skema warna yang konsisten dengan aplikasi
2. THE Tutorial_Modal SHALL menggunakan typography yang konsisten dengan aplikasi
3. THE Navigation_Buttons SHALL menggunakan style yang konsisten dengan tombol lain di aplikasi
4. THE Confirmation_Modal SHALL menggunakan style yang konsisten dengan modal lain di aplikasi

### Requirement 12: Menyimpan Status Tutorial di Database

**User Story:** Sebagai system developer, saya ingin status tutorial disimpan secara persisten di database, sehingga status tidak hilang saat user logout atau berganti device.

#### Acceptance Criteria

1. THE Tutorial_System SHALL menambahkan field company_tutorial_completed di tabel users
2. THE Tutorial_System SHALL menambahkan field user_tutorial_completed di tabel users
3. THE Tutorial_System SHALL menambahkan field admin_tutorial_completed di tabel users
4. THE Tutorial_System SHALL menyimpan nilai boolean (true/false) di Database_Fields
5. WHEN tutorial diselesaikan atau dilewati, THE Tutorial_System SHALL melakukan update query ke database dalam waktu kurang dari 500ms
6. THE Tutorial_System SHALL menggunakan nilai default false untuk Database_Fields pada user baru
