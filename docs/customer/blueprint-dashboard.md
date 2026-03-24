# Blueprint - Dashboard Customer

## Informasi Halaman

| Atribut | Nilai |
|---------|-------|
| **Path** | `/dashboard` |
| **File** | `app/(customer)/dashboard/page.tsx` |
| **Deskripsi** | Halaman utama customer yang menampilkan ringkasan pengiriman, statistik, promo, dan navigasi cepat |
| **Status** | ✅ Aktif |

---

## Fitur

1. **Welcome Card** - Salam sapa berdasarkan waktu hari ini
2. **Quick Actions** - Tombol快捷 untuk Kirim Baru dan Lacak
3. **Points Progress** - Progress points reward ke tier berikutnya
4. **Stats Cards** - Statistik pengiriman (Total, Selesai, Diproses, Tepat Waktu)
5. **Promo Banner** - Banner promo aktif
6. **Performance Metrics** - Metrik kinerja (Rata-rata waktu, Hari Aktif, Rating)
7. **Recent Deliveries** - Daftar pengiriman terkini dengan live tracking
8. **Quick Services** - Layanan lainnya (Jadwal, Asuransi, Dompet, Voucher)
9. **Floating Action Button** - Menu cepat melayang

---

## API yang Digunakan

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/api/customer/promotions` | GET | Mengambil daftar promo |
| `/api/customer/deliveries` | GET | Mengambil riwayat pengiriman |
| `/api/customer/stats` | GET | Mengambil statistik user |
| `/api/customer/notifications` | GET | Mengambil jumlah notifikasi |

---

## Masalah/Bug yang Ditemukan

### 1. API Path Salah

| Atribut | Detail |
|---------|--------|
| **Fitur** | Notifikasi |
| **Lokasi** | Line 200 |
| **Status** | ❌ Bug |
| **Deskripsi** | API path `/api/notifications?limit=1` salah, seharusnya `/api/customer/notifications?limit=1` |
| **Penyebab** | Menggunakan path API yang tidak terdaftar di project |
| **Solusi** | Ubah path menjadi `/api/customer/notifications?limit=1` |

**Kode Sebelum:**
```javascript
const notifResponse = await fetch('/api/notifications?limit=1', {
  signal: abortController.signal
})
```

**Kode Sesudah:**
```javascript
const notifResponse = await fetch('/api/customer/notifications?limit=1', {
  signal: abortController.signal
})
```

---

### 2. Potential Undefined Access (tierColors)

| Atribut | Detail |
|---------|--------|
| **Fitur** | User Tier Badge |
| **Lokasi** | Line 313 |
| **Status** | ⚠️ Warning |
| **Deskripsi** | Akses `tierColors[userPoints.tier]` bisa undefined jika tier tidak ada dalam object keys |
| **Penyebab** | Tidak ada fallback jika tier undefined atau tidak valid |
| **Solusi** | Tambahkan optional chaining dan fallback: `tierColors[userPoints.tier] || tierColors.Bronze` |

**Kode Sebelum:**
```javascript
<div className={`bg-gradient-to-r ${tierColors[userPoints.tier]} px-3 py-1 rounded-full`}>
```

**Kode Sesudah:**
```javascript
<div className={`bg-gradient-to-r ${tierColors[userPoints.tier] || tierColors.Bronze} px-3 py-1 rounded-full`}>
```

---

## Catatan

- Halaman sudah berfungsi dengan baik secara umum
- Bug API notifications menyebabkan notifikasi tidak muncul
- Bug tierColors belum fatal karena default nilai 'Bronze' sudah diset di state, tapi tetap perlu diperbaiki untuk keamanan kode
