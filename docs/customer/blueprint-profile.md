# Blueprint - Profil Customer

## Informasi Halaman

| Atribut | Nilai |
|---------|-------|
| **Path** | `/profile` |
| **File** | `app/(customer)/profile/page.tsx` |
| **Deskripsi** | Halaman profil user dengan pengaturan akun, keamanan, dan notifikasi |
| **Status** | ✅ Aktif (Sudah Diperbaiki) |

---

## Fitur

1. **Profile Header** - Foto profil, nama, email, dan tier badge
2. **Quick Stats** - Points, pengiriman, dan rating
3. **Tab Navigation** - Profile, Settings, Security, Notifications
4. **Profile Form** - Edit informasi pribadi (nama, phone, alamat, dll)
5. **Company Info** - Informasi perusahaan (NPWP, nama perusahaan)
6. **Activity History** - Riwayat aktivitas terbaru
7. **Appearance Settings** - Dark mode toggle
8. **Notification Settings** - Pengaturan notifikasi (push, email, SMS)
9. **Security Settings** - 2FA, biometric, app lock
10. **Login History** - Riwayat login perangkat
11. **QR Code** - Modal QR code profil

---

## API yang Digunakan

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/api/customer/profile` | GET, PATCH | Data dan update profil |
| `/api/customer/stats` | GET | Statistik user |
| `/api/customer/activities` | GET | Riwayat aktivitas |

---

## Masalah/Bug yang Ditemukan

### 1. Tier Colors Undefined (SUDAH DIPERBAIKI)

| Atribut | Detail |
|---------|--------|
| **Fitur** | Tier Badge |
| **Lokasi** | Line 379 |
| **Status** | ✅ Fixed |
| **Deskripsi** | Akses `tierColors[stats.tier].bg` bisa undefined |
| **Solusi** | Menggunakan optional chaining dan fallback: `tierColors[stats.tier]?.bg || tierColors.Bronze.bg` |

---

## Catatan

- Bug sudah diperbaiki
- Semua fitur berfungsi dengan baik
- Data profil diambil dari API real
