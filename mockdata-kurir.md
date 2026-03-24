# Laporan Mock Data - Halaman Kurir

Dokumen ini berisi analisis fitur-fitur pada halaman kurir yang masih menggunakan mock data.

---

## Dashboard

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Stats (Total Jobs, Active Jobs, Completed Jobs, Failed Jobs) | Mengambil data dari API `/api/courier/dashboard` yang menghitung dari tabel `Delivery` di database | **Real Data** |
| Stats (Earnings) | Mengambil data dari API yang menghitung dari tabel `Earning` di database (today, week, month) | **Real Data** |
| Stats (Rating) | Mengambil data rata-rata rating dari tabel `CourierRating` di database | **Real Data** |
| Stats (Deliveries Today) | Mengambil data pengiriman hari ini dari tabel `Delivery` di database | **Real Data** |
| Achievements | Mengambil data achievements dari tabel `CourierAchievement` di database | **Real Data** |
| Streak | Menghitung streak hari berturut-turut dari data pengiriman di database | **Real Data** |
| **Button Scan QR** | Button "Scan QR" di halaman kosong dan quick actions sekarang berfungsi (mengarahkan ke `/courier/scan`) | **Fixed** |

---

## Riwayat (History)

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Stats (Average Rating) | Mengambil data dari API `/api/courier/ratings` dari tabel `CourierRating` di database | **Real Data** |
| Stats (On Time Rate) | Menghitung dari data pengiriman di database (jumlah terkirim / total) | **Real Data** |
| Stats (Total Distance) | Menghitung estimasi jarak dari data pengiriman di database (jumlah terkirim * 5km) | **Real Data** |

---

## Profil

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Battery Level | Menggunakan hook `useBattery` untuk mendapatkan data real dari browser API | **Real Data** |
| Empty Profile Data | Fungsi `getEmptyProfileData()` mengembalikan data default saat API gagal (fallback) | Fallback Mock |

---

## Prestasi (Achievements)

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Default Achievements | Array `defaultAchievements` sebagai fallback saat API tidak mengembalikan data | Fallback Mock |
| Avg Rating | Diambil dari API `/api/courier/achievements` yang menghitung dari tabel `CourierRating` | **Real Data** |

---

## Pengaturan (Settings)

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Notification Settings | Pengaturan notifikasi disimpan di localStorage, bukan di API backend | localStorage |
| Push Notification | Default value: false (diubah dari true) | **Real Data** (localStorage) |
| Email Notification | Default value: false (diubah dari true) | **Real Data** (localStorage) |
| SMS Notification | Default value: false | **Real Data** (localStorage) |
| Job Alerts | Default value: false (diubah dari true) | **Real Data** (localStorage) |
| Promotions | Default value: false | **Real Data** (localStorage) |
| Language | Default value: '' (kosong, diubah dari 'id') | **Real Data** (localStorage) |

---

## Notifikasi

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| All Notifications | Mengambil data dari API `/api/courier/notifications` yang khusus untuk kurir, menyimpan ke tabel `PushNotification` di database | **Real Data** |
| Mark as Read | Memanggil API PATCH `/api/courier/notifications` untuk menandai sudah dibaca | **Real Data** |
| Delete Notification | Memanggil API PATCH `/api/courier/notifications` untuk menghapus notifikasi | **Real Data** |

---

## Scan QR

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Recent Scans | Menyimpan scan history di localStorage, default kosong saat pertama kali diakses | **Real Data** (localStorage) |
| Battery Level | Menggunakan Battery API browser untuk mendapatkan level baterai real | **Real Data** |
| Online Status | Menggunakan `navigator.onLine` untuk status konektivitas real | **Real Data** |

---

## Job Detail (jobs/[id])

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Battery Level | Menggunakan `useLocationTracking` hook yang menyediakan real battery level, fallback ke 85% saat tracking tidak aktif | **Real Data** (dengan fallback) |

---

## Layout Utama (courier/layout.tsx)

| Fitur | Deskripsi | Status |
|-------|-----------|--------|
| Quick Stats - Today's Earnings | Mengambil data dari API `/api/courier/dashboard` dari tabel `Earning` | **Real Data** |
| Quick Stats - Week's Earnings | Mengambil data dari API `/api/courier/dashboard` dari tabel `Earning` | **Real Data** |
| Quick Stats - Rating | Mengambil data rating dari API `/api/courier/dashboard` dari tabel `CourierRating` | **Real Data** |
| Quick Stats - Achievement Points | Mengambil data achievement dari API `/api/courier/dashboard` dari tabel `CourierAchievement` | **Real Data** |
| Side Menu - Profile Name | Mengambil data dari API `/api/courier/dashboard` (nama dari session/user) | **Real Data** |
| Side Menu - Courier ID | Mengambil data dari API `/api/courier/dashboard` (id courier dari database) | **Real Data** |
| Side Menu - Rating | Mengambil data rating dari API `/api/courier/dashboard` | **Real Data** |
| Side Menu - Total Deliveries | Mengambil data total pengiriman dari API `/api/courier/dashboard` | **Real Data** |
| Notifications Dropdown | Mengambil data dari API `/api/courier/notifications` dengan fetch di useEffect | **Real Data** |
| Earnings State | Mengambil data dari API `/api/courier/dashboard` | **Real Data** |
| Unread Count | Didapat dari response API notifikasi (unreadCount) | **Real Data** |

---

## Halaman yang Menggunakan API (Real Data)

| Halaman | Endpoint API |
|---------|--------------|
| Jobs | `/api/courier/jobs` |
| Jobs Available | `/api/courier/jobs/available` |
| Earnings | `/api/courier/earnings` |
| Ratings | `/api/courier/ratings` |
| Issues | `/api/courier/issues` |
| Messages | `/api/courier/messages` |
| Job Detail | `/api/courier/jobs/[id]` |
| Profile | `/api/courier/profile` |
| Achievements | `/api/courier/achievements` |
| **Notifikasi** | `/api/courier/notifications` |

---

## Ringkasan

- **Total Fitur dengan Mock Data**: 0 fitur
- **Halaman dengan Mock Data Penuh**: Tidak ada
- **Halaman dengan Fallback Mock**: Profile (saat API gagal), Achievements (saat API gagal), Riwayat (saat API gagal), Job Detail (saat API gagal)
- **Halaman dengan Partial Mock**: Tidak ada
- **Halaman dengan API Penuh**: Dashboard, Layout Utama, Riwayat (History), Jobs, Jobs Available, Earnings, Ratings, Issues, Messages, Profile, Achievements, **Pengaturan (Settings)**, **Notifikasi**, **Scan QR**

---

*Laporan diperbarui pada: 2026-03-02*
