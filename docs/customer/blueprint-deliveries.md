# Blueprint - Pengiriman (Deliveries) Customer

## Informasi Halaman

| Atribut | Nilai |
|---------|-------|
| **Path** | `/deliveries` |
| **File** | `app/(customer)/deliveries/page.tsx` |
| **Deskripsi** | Halaman riwayat pengiriman customer dengan filter, sort, dan pagination |
| **Status** | ✅ Aktif |

---

## Fitur

1. **Search Bar** - Pencarian berdasarkan resi, penerima, alamat
2. **Quick Filters** - Filter berdasarkan status pengiriman
3. **Stats Cards** - Statistik total pengiriman (Menunggu, Dikirim, Selesai, Gagal)
4. **Performance Metrics** - Metrik kinerja (Tepat Waktu, Rata-rata, Destinasi Favorit, Hari Tersibuk)
5. **View Modes** - Tampilan list, grid, atau calendar
6. **Sort Options** - Urutkan berdasarkan terbaru, terlama, status, harga, ETA
7. **Advanced Filters** - Filter lanjutan (tanggal, harga, tags, layanan, kurir)
8. **Favorites** - Tandai pengiriman favorit
9. **Pagination** - Load more untuk data banyak

---

## API yang Digunakan

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/api/customer/deliveries` | GET | Mengambil daftar pengiriman dengan pagination |
| `/api/customer/stats` | GET | Mengambil statistik user |
| `/api/customer/favorites` | GET, POST, DELETE | Mengelola favorit |

---

## Masalah/Bug yang Ditemukan

### 1. Potential Undefined Access (tierColors)

| Atribut | Detail |
|---------|--------|
| **Fitur** | User Tier Badge |
| **Lokasi** | Line 513 |
| **Status** | ⚠️ Warning |
| **Deskripsi** | Akses `tierColors[stats.tier]` bisa undefined jika tier tidak ada dalam object keys |
| **Penyebab** | Tidak ada fallback jika tier undefined atau tidak valid |
| **Solusi** | Tambahkan optional chaining dan fallback: `tierColors[stats.tier] || tierColors.Bronze` |

**Kode Sebelum:**
```javascript
<div className={`bg-gradient-to-r ${tierColors[stats.tier]} px-3 py-1 rounded-full`}>
```

**Kode Sesudah:**
```javascript
<div className={`bg-gradient-to-r ${tierColors[stats.tier] || tierColors.Bronze} px-3 py-1 rounded-full`}>
```

---

### 2. Potential Undefined Access (statusColors)

| Atribut | Detail |
|---------|--------|
| **Fitur** | Status Badge |
| **Lokasi** | Line 671 |
| **Status** | ⚠️ Warning |
| **Deskripsi** | Akses `statusColors[delivery.status]` bisa undefined jika status tidak valid |
| **Penyebab** | Tidak ada fallback jika status tidak ada dalam object |
| **Solusi** | Tambahkan optional chaining: `statusColors[delivery.status]?.bg` |

**Kode Sebelum:**
```javascript
<span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[delivery.status].bg} text-white`}>
```

**Kode Sesudah:**
```javascript
<span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[delivery.status]?.bg || 'bg-gray-500'} text-white`}>
```

---

### 3. Dynamic Class Name Issue

| Atribut | Detail |
|---------|--------|
| **Fitur** | Quick Filters Buttons |
| **Lokasi** | Line 600 |
| **Status** | ❌ Bug |
| **Deskripsi** | Menggunakan dynamic class name `bg-${config.color}-500` yang tidak bisa di-process oleh Tailwind |
| **Penyebab** | Tailwind tidak bisa mem-proses string interpolation untuk class names |
| **Solusi** | Gunakan object mapping atau template literals yang valid |

**Kode Sebelum:**
```javascript
className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
  selectedStatus === key 
    ? `bg-${config.color}-500 text-white` 
    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400'
}`}
```

**Kode Sesudah:**
```javascript
className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
  selectedStatus === key 
    ? statusColors[key]?.bg + ' text-white' 
    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400'
}`}
```

---

## Catatan

- Halaman sudah berfungsi dengan baik secara umum
- Bug tierColors dan statusColors perlu diperbaiki untuk keamanan kode
- Bug dynamic class name perlu diperbaiki agar filter buttons berfungsi dengan benar
