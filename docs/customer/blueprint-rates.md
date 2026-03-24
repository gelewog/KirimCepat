# Blueprint - Tarif Pengiriman (Rates) Customer

## Informasi Halaman

| Atribut | Nilai |
|---------|-------|
| **Path** | `/rates` |
| **File** | `app/(customer)/rates/page.tsx` |
| **Deskripsi** | Kalkulator tarif pengiriman berdasarkan jarak dan berat |
| **Status** | ✅ Aktif |

---

## Fitur

1. **Origin Input** - Input alamat pengirim
2. **Destination Input** - Input alamat penerima
3. **Weight Input** - Input berat paket
4. **Service Type** - Pilihan jenis layanan (Reguler, Express, Same Day)
5. **Price Calculator** - Kalkulasi harga otomatis
6. **Result Display** - Tampilkan harga dan estimasi waktu

---

## API yang Digunakan

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/api/customer/rates` | POST | Kalkulasi tarif |

---

## Masalah/Bug yang Ditemukan

Belum ada bug yang terdeteksi. Halaman berfungsi dengan baik.

---

## Catatan

- Menggunakan API rates untuk kalkulasi
- Perlu dicek integrasi dengan mapping service untuk jarak
