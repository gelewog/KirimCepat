# Blueprint - Lacak Pengiriman (Tracking) Customer

## Informasi Halaman

| Atribut | Nilai |
|---------|-------|
| **Path** | `/tracking` |
| **File** | `app/(customer)/tracking/page.tsx` |
| **Deskripsi** | Halaman pelacakan pengiriman secara real-time dengan detail lokasi |
| **Status** | ✅ Aktif |

---

## Fitur

1. **Search Tracking** - Input kode resi untuk melacak
2. **Live Tracking** - Peta lokasi real-time pengiriman
3. **Timeline Status** - Riwayat status pengiriman
4. **Delivery Details** - Detail lengkap pengiriman
5. **Courier Info** - Informasi kurir yang mengantar
6. **Share & Copy** - Bagikan atau salin kode resi
7. **Proof of Delivery** - Bukti pengiriman (foto, tanda tangan)

---

## API yang Digunakan

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/api/customer/tracking-subscription` | GET, POST | Langganan tracking |

---

## Masalah/Bug yang Ditemukan

### 1. Monitoring untuk Detail Bug (Perlu Analisis Lanjutan)

| Atribut | Detail |
|---------|--------|
| **Fitur** | Live Tracking Map |
| **Lokasi** | Menggunakan Google Maps atau map library |
| **Status** | ⚠️ Perlu Dicek |
| **Deskripsi** | Pastikan API key Google Maps tersedia dan terkonfigurasi dengan benar |
| **Solusi** | Verifikasi konfigurasi Google Maps di environment variables |

---

## Catatan

- Halaman berfungsi dengan baik untuk tracking dasar
- Perlu dicek integrasi map untuk live tracking
- API subscription untuk notifications perlu diuji
