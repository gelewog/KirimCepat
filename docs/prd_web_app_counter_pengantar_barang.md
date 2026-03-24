# Product Requirements Document (PRD)

## 1. Ringkasan Produk
Aplikasi Web App **Counter Pengantar Barang** adalah sistem berbasis web yang digunakan untuk mengelola proses pengantaran barang dari counter (titik pengiriman) ke tujuan pelanggan. Aplikasi ini melibatkan tiga peran utama: **Kurir**, **Admin**, dan **Super Admin**, dengan tingkat akses dan tanggung jawab yang berbeda.

Tujuan utama aplikasi:
- Mempermudah manajemen pengantaran barang secara terpusat
- Memberikan sistem job delivery yang jelas dan transparan untuk kurir
- Menyediakan kontrol penuh dan audit sistem untuk Super Admin

---

## 2. Tujuan Bisnis
- Digitalisasi proses pengantaran barang yang sebelumnya manual
- Mengurangi kesalahan pencatatan pengiriman
- Meningkatkan efisiensi distribusi barang
- Menyediakan laporan real-time terkait status pengantaran
- Meningkatkan akuntabilitas kurir

---

## 3. Target Pengguna
### 3.1 Kurir
- Kurir internal atau mitra
- Menggunakan aplikasi untuk menerima dan menyelesaikan job pengantaran

### 3.2 Admin
- Petugas counter / operasional
- Mengelola data pengiriman dan kurir

### 3.3 Super Admin
- Pemilik sistem / IT internal
- Memiliki akses penuh terhadap seluruh sistem

---

## 4. Scope Aplikasi
### In Scope
- Autentikasi & otorisasi multi-role
- Manajemen pengiriman barang
- Manajemen kurir
- Monitoring status pengantaran
- Laporan & histori pengantaran

### Out of Scope (fase awal)
- Integrasi pembayaran
- Tracking GPS real-time (opsional fase lanjutan)
- Mobile native app

---

## 5. Role & Hak Akses

### 5.1 Kurir
- Register & Login
- Melihat daftar job pengantaran
- Menerima / menolak job
- Update status pengantaran
- Upload bukti pengantaran (foto)
- Melihat histori job pribadi

### 5.2 Admin
- Login
- Membuat job pengantaran
- Menentukan kurir
- Mengelola data barang
- Mengelola data pelanggan
- Monitoring status pengantaran
- Melihat laporan harian/mingguan

### 5.3 Super Admin
- Semua akses Admin
- Manajemen user (admin & kurir)
- Manajemen role & permission
- Konfigurasi sistem
- Audit log & activity log
- Backup & restore data

---

## 6. Fitur Utama

### 6.1 Autentikasi & Registrasi
- Login dengan email/username & password
- Register khusus kurir (approval oleh admin)
- Reset password
- Session management & token-based auth

### 6.2 Manajemen Pengiriman Barang
- Input data pengiriman:
  - Nama pengirim
  - Nama penerima
  - Alamat tujuan
  - Kontak penerima
  - Jenis barang
  - Berat / jumlah
  - Catatan khusus
- Penentuan kurir
- Estimasi waktu pengantaran

### 6.3 Job Pengantaran (Kurir)
- Daftar job tersedia
- Detail job pengantaran
- Status job:
  - Menunggu
  - Diterima
  - Dalam perjalanan
  - Terkirim
  - Gagal
- Upload bukti pengantaran

### 6.4 Monitoring & Tracking
- Dashboard status pengiriman
- Filter berdasarkan status, tanggal, kurir
- Timeline aktivitas pengiriman

### 6.5 Manajemen Data
#### Admin & Super Admin
- CRUD data kurir
- CRUD data admin
- CRUD data pelanggan
- CRUD data barang

### 6.6 Laporan & Histori
- Laporan pengantaran harian
- Laporan per kurir
- Export laporan (PDF / Excel)

### 6.7 Audit & Log Sistem (Super Admin)
- Log login user
- Log perubahan data
- Log status pengiriman

---

## 7. Alur Pengguna (User Flow)

### 7.1 Kurir
1. Register akun
2. Menunggu approval admin
3. Login
4. Melihat job tersedia
5. Menerima job
6. Update status pengantaran
7. Upload bukti
8. Job selesai

### 7.2 Admin
1. Login
2. Input data pengiriman
3. Assign kurir
4. Monitoring status
5. Generate laporan

### 7.3 Super Admin
1. Login
2. Kelola user & role
3. Monitoring sistem
4. Audit & backup

---

## 8. Kebutuhan Fungsional
- Sistem role-based access control (RBAC)
- Validasi input data
- Notifikasi status (opsional: email/WA)
- Pencarian & filter data

---

## 9. Kebutuhan Non-Fungsional
- Keamanan:
  - Hash password
  - HTTPS
  - Proteksi CSRF & XSS
- Performa:
  - Response < 3 detik
- Skalabilitas:
  - Mendukung banyak kurir & job
- Reliability:
  - Backup data otomatis

---

## 10. Teknologi (Rekomendasi)
- Frontend: React / Next.js
- Backend: Node.js / Laravel
- Database: MySQL / PostgreSQL
- Auth: JWT / Session
- Storage: Cloud Object Storage

---

## 11. Struktur Database (High Level)
- users
- roles
- permissions
- couriers
- deliveries
- delivery_status_logs
- customers
- items
- audit_logs

---

## 12. KPI & Metode Sukses
- Waktu rata-rata pengantaran
- Jumlah pengantaran sukses
- Aktivitas kurir harian
- Error rate sistem

---

## 13. Risiko & Mitigasi
| Risiko | Mitigasi |
|------|---------|
| Kurir tidak update status | Reminder & monitoring |
| Human error input data | Validasi & form UX |
| Beban sistem tinggi | Optimasi query & caching |

---

## 14. Roadmap Pengembangan
### Fase 1
- Auth & role
- Manajemen pengiriman
- Dashboard admin & kurir

### Fase 2
- Laporan lanjutan
- Audit log
- Notifikasi

### Fase 3
- Tracking GPS
- Mobile optimization

---

## 15. Catatan Tambahan
Dokumen PRD ini menjadi acuan utama bagi tim developer, designer, dan stakeholder dalam proses pengembangan aplikasi.

