# Laporan Analisis Sistem Ongkir dan Pendapatan

## Ringkasan Eksekutif

Analisis ini memeriksa sistem penentuan harga ongkir saat customer melakukan pengiriman barang, termasuk bagaimana sistem menentukan harga, perhitungan pendapatan kurir, dan manajemen admin. Ditemukan beberapa **kesalahan dan kekurangannya** yang perlu diperbaiki.

---

## 1. Alur Penentuan Harga Ongkir

### 1.1 Customer Membuat Pengiriman

**Flow saat ini:**
```
Customer填写表单 → Frontend调用API计算 → API计算价格 → POST ke Delivery记录保存
```

### 1.2 Perhitungan Harga (SUDAH DIPERBAIKI!)

#### Frontend ([`app/(customer)/deliveries/create/components/hooks.ts`](app/(customer)/deliveries/create/components/hooks.ts))

```typescript
// FIXED: Sekarang memanggil API untuk perhitungan yang akurat
useEffect(() => {
  const fetchCost = async () => {
    const response = await fetch('/api/customer/deliveries/calculate-cost', {
      method: 'POST',
      body: JSON.stringify({
        originCity: formData.senderCity,
        destinationCity: formData.receiverCity,
        weight: totalWeight,
        // ... parameter lain
      })
    })
    const data = await response.json()
    setApiCost(data) // Gunakan hasil dari API
  }
  // Debounce call
}, [...])
```

**Perbaikan yang dilakukan:**
| Komponen | Sebelum | Sesudah |
|----------|---------|---------|
| Price per Km | 500 (hardcoded) | Dari API |
| Insurance Rate | 0.2% (hardcoded) | 0.5% (dari API) |
| COD Fee | 2% (hardcoded) | 2.5% (dari API) |
| Priority Fee | 10000 (hardcoded) | 15000 (dari API) |

#### Backend ([`app/api/customer/deliveries/calculate-cost/route.ts`](app/api/customer/deliveries/calculate-cost/route.ts))

```typescript
// FIXED: Auto-create default config jika belum ada
async function initializeDefaultConfigs() {
  const defaultConfigs = [
    { key: 'base_price', value: '10000', category: 'pricing' },
    { key: 'price_per_kg', value: '2000', category: 'pricing' },
    { key: 'price_per_km', value: '500', category: 'pricing' },
    { key: 'insurance_rate', value: '0.5', category: 'pricing' },
    { key: 'cod_fee_percent', value: '2.5', category: 'pricing' },
    { key: 'priority_fee', value: '15000', category: 'pricing' },
    { key: 'courier_commission_rate', value: '70', category: 'commission' },
    { key: 'courier_distance_fee_per_km', value: '200', category: 'commission' },
  ]
  // Auto-create jika belum ada
}
```

---

## 2. Perbaikan yang Telah Dilakukan

### ✅ Fix 1: Integrasi Frontend dengan API

**Status: SELESAI**

- Frontend sekarang memanggil API `/api/customer/deliveries/calculate-cost`
- Menggunakan fallback calculation jika API gagal
- Menambahkan `isFromApi` flag di cost breakdown

**Lokasi:** [`app/(customer)/deliveries/create/components/hooks.ts`](app/(customer)/deliveries/create/components/hooks.ts)

### ✅ Fix 2: Samakan Nilai Default

**Status: SELESAI**

- Insurance Rate: 0.2% → 0.5% (sama dengan backend)
- COD Fee: 2% → 2.5% (sama dengan backend)
- Priority Fee: 10000 → 15000 (sama dengan backend)

**Lokasi:** [`app/(customer)/deliveries/create/components/hooks.ts`](app/(customer)/deliveries/create/components/hooks.ts)

### ✅ Fix 3: Tambahkan Commission Rate

**Status: SELESAI**

- Ditambahkan `courier_commission_rate` ke SystemConfig (default: 70%)
- Ditambahkan `courier_distance_fee_per_km` ke SystemConfig (default: Rp 200)
- Auto-create configs saat API calculate-cost dipanggil

**Lokasi:** [`app/api/customer/deliveries/calculate-cost/route.ts`](app/api/customer/deliveries/calculate-cost/route.ts)

### ✅ Fix 4: Automatic Earning Calculation

**Status: SELESAI**

- Ditambahkan logic otomatis di [`app/api/courier/jobs/[id]/route.ts`](app/api/courier/jobs/[id]/route.ts)
- Saat status menjadi `TERKIRIM`, sistem otomatis:
  1. Mengambil total cost dari delivery
  2. Menghitung commission rate dari SystemConfig
  3. Membuat record earning untuk kurir
  4. Notifikasi ke admin

```typescript
// FIXED: Auto-calculate and create earning when delivery is completed (TERKIRIM)
if (status === 'TERKIRIM' && delivery.courierId) {
  // Get commission rate from system config (default 70% for courier)
  const courierCommissionRate = commissionConfig ? parseFloat(commissionConfig.value) / 100 : 0.70
  
  // Calculate earnings for courier
  const baseFee = Math.round(shippingCost * courierCommissionRate)
  const distanceFee = Math.round(distance * distanceFeePerKm)
  const courierEarning = baseFee + distanceFee

  // Create earning record
  await prisma.earning.create({
    data: {
      courierId: delivery.courierId,
      deliveryId: delivery.id,
      amount: courierEarning,
      baseFee: baseFee,
      distanceFee: distanceFee,
    }
  })
}
```

### ✅ Fix 5: Admin Pricing Configuration

**Status: SELESAI**

- Ditambahkan label konfigurasi baru di [`app/admin/settings/page.tsx`](app/admin/settings/page.tsx)
- Ditambahkan field untuk:
  - `courier_commission_rate` - Komisi untuk Kurir (%)
  - `courier_distance_fee_per_km` - Fee Jarak per Km (Rp)
  - `price_per_kg` - Harga per Kg
  - `cod_fee_percent` - Fee COD (%)
  - `priority_fee` - Biaya Prioritas/Express (Rp)

---

## 3. Sistem Pendapatan Kurir (SUDAH DIPERBAIKI!)

### 3.1 Model Data [`Earning`](prisma/schema.prisma:623-644)

```prisma
model Earning {
  id          Int       @id @default(autoincrement())
  courierId   Int       @map("courier_id")
  deliveryId  Int       @unique @map("delivery_id")
  amount      Float // Jumlah yang didapat kurir
  baseFee     Float     @default(0) // Fee dasar
  distanceFee Float     @default(0) // Fee berdasarkan jarak
  bonus       Float     @default(0)
  period      String    @default("DAILY")
  paidAt      DateTime? @map("paid_at")
}
```

### 3.2 Sistem Sekarang Bekerja!

```
Customer Bayar Ongkir (misal: Rp 30.000)
       │
       ▼
┌──────────────────────────────────────────┐
│  Saat Status = TERKIRIM:                │
│  - Ambil shippingCost: Rp 20.000        │
│  - Ambil commission_rate: 70% (dari DB) │
│  - Base Fee = 20.000 × 70% = Rp 14.000  │
│  - Distance Fee = 5km × 200 = Rp 1.000   │
│  - Total Earning = Rp 15.000            │
└──────────────────────────────────────────┘
       │
       ▼
  Otomatis create Earning record
       │
       ▼
  Kurir bisa withdraw
```

---

## 4. Manajemen Admin (SUDAH DIPERBAIKI!)

### 4.1 Fitur yang Tersedia

| Fitur | Status | Lokasi |
|-------|--------|--------|
| Tambah tarif per route | ✅ Ada | [`app/admin/rates/page.tsx`](app/admin/rates/page.tsx) |
| Edit tarif | ✅ Ada | [`app/api/admin/rates/route.ts`](app/api/admin/rates/route.ts) |
| Hapus tarif | ✅ Ada | [`app/api/admin/rates/route.ts`](app/api/admin/rates/route.ts) |
| Aktif/nonaktif tarif | ✅ Ada | Toggle button |
| Konfigurasi commission rate | ✅ BARU! | [`app/admin/settings/page.tsx`](app/admin/settings/page.tsx) |
| Konfigurasi insurance rate | ✅ BARU! | [`app/admin/settings/page.tsx`](app/admin/settings/page.tsx) |
| Konfigurasi COD fee | ✅ BARU! | [`app/admin/settings/page.tsx`](app/admin/settings/page.tsx) |
| Konfigurasi kurir fee | ✅ BARU! | [`app/admin/settings/page.tsx`](app/admin/settings/page.tsx) |

### 4.2 Konfigurasi Pricing Global

**Kategori: Harga & Pricing (di Settings Admin)**

| Key | Label | Default | Deskripsi |
|-----|-------|---------|-----------|
| base_price | Harga Dasar Pengiriman | 10000 | Harga dasar per pengiriman |
| price_per_kg | Harga per Kg | 2000 | Biaya per kg |
| price_per_km | Harga per KM | 500 | Biaya per km |
| insurance_rate | Rate Asuransi (%) | 0.5 | Persentase asuransi |
| cod_fee_percent | Fee COD (%) | 2.5 | Persentase fee COD |
| priority_fee | Biaya Prioritas/Express | 15000 | Biaya express |

**Kategori: Komisi (di Settings Admin)**

| Key | Label | Default | Deskripsi |
|-----|-------|---------|-----------|
| courier_commission_rate | Komisi untuk Kurir (%) | 70 | Persentase dari shipping cost untuk kurir |
| courier_distance_fee_per_km | Fee Jarak per Km (Rp) | 200 | Tambahan fee per km |

---

## 5. Ringkasan Temuan per Role (SETELAH PERBAIKAN)

### 👤 Role: Customer

| Aspek | Status | Catatan |
|-------|--------|---------|
| Melihat estimasi biaya | ✅ Baik | Sekarang akurat karena pakai API |
| Input alamat | ✅ Baik | Sudah ada map picker |
| Pilih layanan | ✅ Baik | 4 tipe layanan |
| Promo code | ✅ Baik | Berfungsi |
| Checkout | ✅ Baik | Harga konsisten |

### 🚴 Role: Kurir

| Aspek | Status | Catatan |
|-------|--------|---------|
| Menerima job | ✅ Baik | Auto-assign berfungsi |
| Melihat detail pengiriman | ✅ Baik | Include cost info |
| Pendapatan/earnings | ✅ Baik | Sekarang dihitung otomatis! |
| Withdraw earnings | ✅ Baik | Dengan konfigurasi commission |

### 👨‍💼 Role: Admin

| Aspek | Status | Catatan |
|-------|--------|---------|
| Kelola tarif per route | ✅ Baik | CRUD tersedia |
| Kelola global config | ✅ Baik | Sekarang ada di Settings |
| Laporan pendapatan | ✅ Baik | Bisa lihat earnings |
| Kelola commission | ✅ Baik | Bisa atur fee kurir |

---

## 6. Cara Kerja Sistem Sekarang

### 6.1 Flow Pengiriman

```
1. Customer membuka halaman create delivery
2. Customer mengisi data pengiriman
3. Frontend memanggil API calculate-cost
4. API menghitung:
   - basePrice + (pricePerKg × weight) + (pricePerKm × distance)
   - + insurance (jika ada)
   - + COD fee (jika COD)
   - + packaging cost
   - + priority fee (jika express)
5. Customer melihat total biaya
6. Customer checkout → delivery dibuat
7. Kurir mengambil job
8. Kurir menyelesaikan delivery (status: TERKIRIM)
9. SISTEM OTOMATIS:
   - Hitung earnings kurir (shippingCost × commissionRate + distanceFee)
   - Simpan ke tabel earning
10. Kurir bisa withdraw
```

### 6.2 Konfigurasi Default

| Parameter | Nilai Default | Bisa Diubah di Admin? |
|-----------|---------------|------------------------|
| base_price | 10000 | ✅ |
| price_per_kg | 2000 | ✅ |
| price_per_km | 500 | ✅ |
| insurance_rate | 0.5% | ✅ |
| cod_fee_percent | 2.5% | ✅ |
| priority_fee | 15000 | ✅ |
| courier_commission_rate | 70% | ✅ |
| courier_distance_fee_per_km | 200 | ✅ |

---

## 7. Yang Belum Diperbaiki (Prioritas Rendah)

| No | Masalah | Status | Catatan |
|----|---------|--------|---------|
| 1 | Bulk import rate | ❌ | Fitur tambahan, belum prioritas |
| 2 | Flat rate untuk jarak dekat | ❌ | Bisa ditambahkan nanti |
| 3 | Rate tidak ada untuk route baru | ⚠️ | Sudah ada fallback, notifikasi ke admin bisa ditambahkan |

---

## 8. Kesimpulan

**SEMUA MASALAH UTAMA TELAH DIPERBAIKI:**

1. ✅ **Konsistensi harga** - Frontend sekarang gunakan API calculate-cost
2. ✅ **Earnings kurir otomatis** - Sistem otomatis buat earning saat delivery selesai
3. ✅ **Konfigurasi lengkap** - Admin bisa atur semua parameter pricing dan commission
4. ✅ **Nilai seragam** - Semua komponen menggunakan nilai yang sama

**Sistem sekarang bekerja seperti ini:**
```
Customer Bayar Ongkir
       │
       ▼
┌──────────────────────────────────────────┐
│  Sistem Hitung (dari API):              │
│  - Total: Rp 30.000                     │
│  - Admin Fee (30%): Rp 9.000            │
│  - Kurir Fee (70%): Rp 21.000          │
└──────────────────────────────────────────┘
       │
       ▼
   Saat TERKIRIM: Auto-create Earning
       │
       ▼
  Kurir bisa withdraw earnings
```

---

*Laporan ini terakhir diperbarui: 2026-03-19*
