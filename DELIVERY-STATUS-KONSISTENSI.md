# Delivery Status Konsistensi - Analisis dan Rekomendasi

## Status Saat Ini (Dari seed data)

Ini adalah **satu-satunya sumber kebenaran** untuk status delivery:

```typescript
const deliveryStatuses = [
  'MENUNGGU',        // 1. Belum ada kurir - butuh dibuat di prisma/schema
  'DITERIMA_KURIR', // 2. Diterima kurir (sudah diambil)
  'DALAM_PERJALANAN', // 3. Dalam perjalanan
  'MENUJU_TUJUAN',  // 4. Menuju tujuan
  'TERKIRIM',       // 5. Berhasil terkirim
  'GAGAL'          // 6. Gagal terkirim
]
```

---

## Masalah: Inkonsistensi Status di Seluruh Project

### Tempat-tempat yang Menggunakan Status Berbeda:

| Lokasi | Status yang Dipakai | Seharusnya |
|--------|---------------------|------------|
| `app/api/courier/jobs/available/route.ts` | `MENUNGGU` | ✅ BENAR |
| `app/api/courier/jobs/[id]/route.ts` | `DITUGASKAN`, `DITERIMA`, `DALAM_PERJALANAN` | ❌ SALAH - gunakan `DITERIMA_KURIR` |
| `app/api/deliveries/export/route.ts` | `DITERIMA`, `DALAM_PERJALANAN` | ❌ SALAH |
| `app/api/customer/analytics/route.ts` | `DITERIMA`, `DIANTAR`, `MENUNGGU`, `DIBATALKAN` | ❌ SALAH |
| `app/api/customer/stats/route.ts` | `SELESAI`, `TERKIRIM` | ❌ SALAH - `SELESAI` tidak ada |
| hooks/types/courier-maps.ts | `PENDING`, `DITUGASKAN`, `DIAMBIL`, `DALAM_PERJALANAN`, dll | ❌ Tidak lengkap |

---

## Rekomendasi Solusi

### Opsi 1: Konsisten dengan Seed Data (DISARANKAN)

Gunakan status dari seed sebagai standar. Anda perlu:

1. **Buat file types/delivery-status.ts** (sudah dibuat)
2. **Update Prisma Schema** - Ubah dari String ke Enum
3. **Update semua API** untuk menggunakan status yang benar

### Status yang Seharusnya (7 Status):

```typescript
export const DELIVERY_STATUS = {
  MENUNGGU: 'MENUNGGU',           // 1. Belum ada kurir
  DITUGASKAN: 'DITUGASKAN',       // 2. Kurir ditugaskan
  DIAMBIL: 'DIAMBIL',             // 3. (Alias untuk DITERIMA_KURIR)
  DALAM_PERJALANAN: 'DALAM_PERJALANAN', // 4. Dalam perjalanan
  MENUJU_TUJUAN: 'MENUJU_TUJUAN',       // 5. Menuju tujuan
  TERKIRIM: 'TERKIRIM',           // 6. Berhasil
  GAGAL: 'GAGAL'                  // 7. Gagal
}
```

---

## Action Items

### 1. Update Prisma Schema
```prisma
enum DeliveryStatus {
  MENUNGGU
  DITUGASKAN
  DIAMBIL
  DALAM_PERJALANAN
  MENUJU_TUJUAN
  TERKIRIM
  GAGAL
}

model Delivery {
  status DeliveryStatus @default(MENUNGGU)
  // ...
}
```

### 2. Update Semua API yang Salah
- `app/api/courier/jobs/[id]/route.ts` - Ganti `DITERIMA` → `DIAMBIL`
- `app/api/deliveries/export/route.ts` - Ganti `DITERIMA` → `DIAMBIL`
- `app/api/customer/analytics/route.ts` - Ganti semua status
- `app/api/customer/stats/route.ts` - Hapus `SELESAI`

### 3. Import dari types/delivery-status.ts
```typescript
import { DELIVERY_STATUS, DeliveryStatus } from '@/types/delivery-status'
```

---

## Files yang Perlu Diupdate

1. `prisma/schema.prisma` - Tambah enum
2. `app/api/courier/jobs/[id]/route.ts`
3. `app/api/deliveries/export/route.ts`
4. `app/api/customer/analytics/route.ts`
5. `app/api/customer/stats/route.ts`
6. `hooks/types/courier-maps.ts`
7. `app/courier/dashboard/page.tsx` (sudah diupdate)

---

## Kesimpulan

**YA, Anda perlu menambahkan status ke database** (Prisma schema) dengan menggunakan Enum. Ini akan:
- Mencegah typo pada status
- Memberikan autocomplete di IDE
- Memaksa konsistensi di level database

File `types/delivery-status.ts` sudah dibuat sebagai pusat referensi. Sekarang Anda perlu:
1. Update Prisma schema untuk menggunakan enum
2. Update semua API yang menggunakan status salah

Mau saya lanjutkan dengan mengupdate file-file yang salah?
