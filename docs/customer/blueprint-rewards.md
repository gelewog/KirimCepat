# Blueprint - Rewards & Points Customer

## Informasi Halaman

| Atribut | Nilai |
|---------|-------|
| **Path** | `/rewards` |
| **File** | `app/(customer)/rewards/page.tsx` |
| **Deskripsi** | Halaman points reward dan penukaran hadiah |
| **Status** | ✅ Aktif |

---

## Fitur

1. **Points Display** - Total points dan tier info
2. **Points History** - Riwayat perubahan points
3. **Rewards List** - Daftar reward yang bisa ditukar
4. **Redeem Feature** - Tukar points dengan reward
5. **Tier Progress** - Progress ke tier berikutnya

---

## API yang Digunakan

| Endpoint | Method | Fungsi |
|----------|--------|--------|
| `/api/customer/points` | GET | Points customer |
| `/api/customer/points/history` | GET | Riwayat points |
| `/api/customer/rewards` | GET | Rewards tersedia |
| `/api/customer/rewards/redeem` | POST | Tukar reward |

---

## Masalah/Bug yang Ditemukan

Belum ada bug yang terdeteksi.

---

## Catatan

- Menggunakan API rewards dan points
