# Blueprint - Buat Pengiriman (Create Delivery) Customer

## Informasi Halaman

| Atribut | Nilai |
|---------|-------|
| **Path** | `/deliveries/create` |
| **File** | `app/(customer)/deliveries/create/page.tsx` |
| **Deskripsi** | Formulir untuk membuat pengiriman baru |
| **Status** | ✅ Aktif |

---

## Fitur

1. **Sender Info** - Informasi pengirim (nama, phone, alamat)
2. **Receiver Info** - Informasi penerima (nama, phone, alamat)
3. **Package Details** - Detail paket (jenis, berat, dimensi)
4. **Service Type** - Jenis layanan (Reguler, Express, Same Day)
5. **Insurance Option** - Opsi asuransi
6. **Package Type Selection** - Jenis barang
7. **Notes** - Catatan tambahan
8. **Price Calculator** - Kalkulasi harga real-time

---

## API yang Digunakan

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/api/customer/deliveries` | POST | Membuat pengiriman baru |
| `/api/customer/addresses` | GET | Mengambil alamat saved |
| `/api/item-types` | GET | Mengambil jenis item |

---

## Masalah/Bug yang Ditemukan

Belum ada bug yang terdeteksi.

---

## Catatan

- Halaman utama untuk membuat pengiriman
- Menggunakan multiple API calls
