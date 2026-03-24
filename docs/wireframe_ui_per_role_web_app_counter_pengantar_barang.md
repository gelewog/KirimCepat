# Wireframe UI per Role

Dokumen ini berisi **wireframe konseptual (low–mid fidelity)** untuk setiap role: **Kurir, Admin, dan Super Admin**. Wireframe ditulis dalam bentuk struktur layout, komponen UI, dan interaksi agar mudah diimplementasikan oleh UI/UX Designer maupun Frontend Developer.

---

## 1. Global UI Layout (Semua Role)

### 1.1 Layout Dasar

```
┌──────────────────────── Header (Fixed) ────────────────────────┐
│ Logo | App Name | User Menu (Profile, Logout)                   │
├──────────── Sidebar (Fixed) ────────────┬─────────────────────┤
│ Dashboard                                │                     │
│ Menu sesuai role                         │   Content Area      │
│                                         │   (Scrollable)      │
│                                         │                     │
└─────────────────────────────────────────┴─────────────────────┘
```

### 1.2 Aturan UI Global
- Header & Sidebar **fixed**
- Content area **scrollable**
- Responsive (mobile → sidebar collapse)
- Status menggunakan **badge warna**
- Semua tabel memiliki:
  - Search
  - Filter
  - Pagination

---

## 2. Wireframe – Kurir

### 2.1 Halaman Login Kurir

Komponen:
- Input Email / Username
- Input Password
- Button Login
- Link "Daftar sebagai Kurir"
- Info status akun (pending approval)

---

### 2.2 Halaman Dashboard Kurir

```
[ Card ] Total Job Hari Ini
[ Card ] Job Aktif
[ Card ] Job Selesai

[ Tabel ] Job Terbaru
- Kode Pengiriman
- Alamat Tujuan
- Status
- Aksi (Detail)
```

Interaksi:
- Klik job → Detail Job

---

### 2.3 Halaman Daftar Job

```
Filter: [Status] [Tanggal]

Tabel Job:
- Kode
- Alamat
- Nama Penerima
- Status
- Aksi (Terima / Detail)
```

Aturan:
- Job hanya bisa diterima jika status = DITUGASKAN

---

### 2.4 Halaman Detail Job Kurir

```
Informasi Pengiriman
- Kode Tracking
- Nama Pengirim
- Nama Penerima
- Alamat Tujuan
- Kontak

Timeline Status
- Diterima
- Dalam Perjalanan
- Terkirim / Gagal

[ Button ] Update Status
[ Button ] Upload Bukti
```

---

### 2.5 Upload Bukti Pengantaran

Komponen:
- Preview gambar
- Input file (kamera / galeri)
- Catatan
- Button Submit

Validasi:
- Format gambar
- Maksimal ukuran file

---

## 3. Wireframe – Admin

### 3.1 Dashboard Admin

```
[ Card ] Total Pengiriman Hari Ini
[ Card ] Dalam Proses
[ Card ] Selesai
[ Card ] Gagal

[ Chart ] Status Pengiriman
```

---

### 3.2 Halaman Buat Pengiriman

Form:
- Nama Pengirim
- Nama Penerima
- Nomor Penerima
- Alamat Tujuan (Textarea)
- Jenis Barang
- Berat / Jumlah
- Estimasi Waktu

[ Button ] Simpan & Assign Kurir

---

### 3.3 Halaman Assign Kurir

```
Detail Pengiriman

Dropdown Kurir
- Nama Kurir
- Status Aktif

[ Button ] Assign
```

---

### 3.4 Daftar Pengiriman (Admin)

```
Filter: Status | Kurir | Tanggal

Tabel:
- Kode
- Kurir
- Tujuan
- Status
- Aksi (Detail)
```

---

### 3.5 Detail Pengiriman (Admin)

```
Informasi Lengkap Pengiriman

Timeline Status

Bukti Pengantaran (Preview)
```

---

## 4. Wireframe – Super Admin

### 4.1 Dashboard Sistem

```
[ Card ] Total User
[ Card ] Total Kurir Aktif
[ Card ] Total Pengiriman
[ Card ] Error / Gagal
```

---

### 4.2 Manajemen User

```
Tabs: Admin | Kurir

Tabel User:
- Nama
- Email
- Role
- Status
- Aksi (Edit, Suspend)
```

---

### 4.3 Detail User

```
Informasi User
- Nama
- Email
- Role
- Status

[ Button ] Aktifkan / Suspend
[ Button ] Reset Password
```

---

### 4.4 Audit Log

```
Filter: User | Tanggal | Aksi

Tabel Log:
- User
- Aksi
- Entity
- Waktu
```

---

## 5. Mobile Wireframe (Ringkas)

### Kurir (Prioritas Mobile)
- Bottom navigation:
  - Dashboard
  - Job
  - Riwayat
  - Profile

Admin & Super Admin:
- Sidebar collapse → drawer

---

## 6. UX Rules & Constraint

- Semua aksi penting → confirmation modal
- Status irreversible (tidak bisa mundur)
- Loading state & empty state wajib
- Error message jelas & spesifik

---

## 7. Handoff ke Designer & Developer

Dokumen ini dapat langsung diterjemahkan ke:
- Figma Wireframe
- Component-based UI (React)
- Storybook

---

## 8. Catatan Akhir

Wireframe ini menjadi **acuan utama UI/UX**, setiap perubahan alur harus selaras dengan PRD & Blueprint Teknis.

