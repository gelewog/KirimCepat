# Laporan Analisis Biaya Ongkir (Pengiriman)

## 1. Pendahuluan

Dokumen ini menjelaskan bagaimana biaya ongkir dihitung dalam sistem Kirim Cepat, faktor-faktor yang mempengaruhi biaya, serta bagaimana admin dapat mengelola dan mengatur biaya pengiriman.

---

## 2. Faktor-Faktor yang Menentukan Biaya Ongkir

### 2.1 Komponen Utama Perhitungan Biaya

Biaya ongkir dihitung berdasarkan formula berikut:

```
Total Biaya = Base Price + (Price per Kg × Berat) + (Price per Km × Jarak)
```

| Komponen | Deskripsi | Contoh Nilai |
|----------|------------|--------------|
| **Base Price** | Harga dasar tetap per pengiriman | Rp 8.000 - Rp 35.000 |
| **Price per Kg** | Biaya per kilogram berat paket | Rp 2.000/kg |
| **Price per Km** | Biaya per kilometer jarak (opsional) | Rp 0 - Rp 500/km |

### 2.2 Faktor-Faktor Utama

#### a) Berat Paket (Weight)
- Berat paket dalam kilogram
-直接影响 biaya transportasi
- Minimum 1 kg untuk perhitungan

#### b) Jarak/Route (Origin → Destination)
- Kota asal ke kota tujuan
- Ditentukan oleh `originCity` dan `destinationCity`
- Jarak dapat mempengaruhi jika `pricePerKm` > 0

#### c) Tipe Layanan (Service Type)
- **ECONOMY**: Pengiriman hemat 3-4 hari kerja (Rp 8.000/kg)
- **REGULER**: Pengiriman standar 2-3 hari kerja (Rp 10.000/kg)
- **EXPRESS**: Pengiriman cepat 1 hari kerja (Rp 20.000/kg)
- **SAME_DAY**: Sampai di hari yang sama (Rp 35.000/kg)

#### d) Biaya Tambahan (Additional Costs)

| Jenis Biaya | Deskripsi | Perhitungan |
|-------------|-----------|------------|
| **Asuransi (Insurance)** | Perlindungan barang | 0.5% dari nilai barang |
| **Packaging** | Kemasan khusus | Rp 10.000 |
| **Prioritas** | Handling lebih cepat | Rp 15.000 |
| **COD (Cash on Delivery)** | Bayar di tempat | 2.5% dari jumlah COD |
| **SMS Notifikasi** | Update via SMS | Rp 500 |
| **Foto Paket** | Dokumentasi saat pickup | Rp 2.000 |
| **Tanda Tangan Digital** | Bukti penerimaan digital | Rp 1.000 |

---

## 3. Model Data (Database)

### 3.1 DeliveryRate Model

Lokasi: `prisma/schema.prisma` (baris 1483-1503)

```prisma
model DeliveryRate {
  id              Int     @id @default(autoincrement())
  originCity      String  @map("origin_city")      // Kota asal
  destinationCity String  @map("destination_city")  // Kota tujuan
  serviceType     String  @map("service_type")     // ECONOMY, REGULER, EXPRESS, SAME_DAY
  basePrice       Float   @map("base_price")       // Harga dasar
  pricePerKg      Float   @map("price_per_kg")     // Harga per kg
  pricePerKm      Float   @default(0) @map("price_per_km") // Harga per km
  estimatedDays   Int     @default(3) @map("estimated_days") // Estimasi hari
  isActive        Boolean @default(true) @map("is_active")
  
  @@unique([originCity, destinationCity, serviceType])
}
```

### 3.2 DeliveryService Model

Lokasi: `prisma/schema.prisma` (baris 242-271)

```prisma
model DeliveryService {
  id              Int @id @default(autoincrement())
  deliveryId      Int @unique @map("delivery_id")
  
  // Tipe Layanan
  serviceType     String? @map("service_type")  // REGULAR, EXPRESS, SAME_DAY
  
  // Biaya
  totalCost       Float @default(0) @map("total_cost")      // Total biaya
  shippingCost    Float @default(0) @map("shipping_cost")   // Biaya pengiriman
  insuranceCost  Float @default(0) @map("insurance_cost")  // Biaya asuransi
  packagingCost  Float @default(0) @map("packaging_cost")  // Biaya packing
  
  // Layanan Tambahan
  isInsurance     Boolean @default(false) @map("is_insurance")
  isCOD           Boolean @default(false) @map("is_cod")
  codAmount       Float   @default(0) @map("cod_amount")
  
  // Packaging
  packagingType   String? @map("packaging_type")  // BOX, ENVELOPE
}
```

---

## 4. Cara Perhitungan Biaya (Implementation)

### 4.1 API Perhitungan Ongkir

Lokasi: `app/api/customer/rates/route.ts`

```typescript
// Perhitungan harga dengan jarak dan berat
const ratesWithPrice = rates.map(rate => {
  const basePrice = rate.basePrice
  const weightPrice = rate.pricePerKg * weight
  
  // Hitung biaya jarak jika pricePerKm ada
  let distancePrice = 0
  if (rate.pricePerKm && distanceParam) {
    distancePrice = rate.pricePerKm * distanceParam
  }
  
  const totalPrice = basePrice + weightPrice + distancePrice
  
  return {
    ...rate,
    calculatedPrice: totalPrice,
    distance: distanceParam || 0
  }
})
```

### 4.2 Rute API

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/customer/rates` | Menghitung tarif berdasarkan origin, destination, dan berat |
| POST | `/api/customer/rates` | Membuat/memperbarui tarif (admin) |

### 4.3 Parameter Request

```
GET /api/customer/rates?origin=Jakarta&destination=Bandung&weight=5&distance=150
```

| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| origin | string | Kota asal |
| destination | string | Kota tujuan |
| weight | number | Berat paket (kg) |
| originLat | number | Latitude asal (opsional) |
| originLng | number | Longitude asal (opsional) |
| destLat | number | Latitude tujuan (opsional) |
| destLng | number | Longitude tujuan (opsional) |
| distance | number | Jarak dalam km (opsional) |

---

## 5. Manajemen Admin untuk Mengatur Biaya Ongkir

### 5.1 Cara Admin Mengelola Tarif

#### A. Melalui API Langsung

Admin dapat membuat atau memperbarui tarif menggunakan POST ke `/api/customer/rates`:

```json
{
  "originCity": "Jakarta",
  "destinationCity": "Bandung",
  "serviceType": "REGULER",
  "basePrice": 10000,
  "pricePerKg": 2000,
  "pricePerKm": 500,
  "estimatedDays": 2
}
```

#### B. Lewat Halaman Admin (Jika Diimplementasikan)

Admin dapat mengakses halaman pengaturan melalui `app/admin/settings/page.tsx` yang memiliki field:

| Field | Deskripsi |
|-------|-----------|
| base_price | Harga Dasar |
| price_per_km | Harga per KM |
| min_weight | Berat Minimum (KG) |
| max_weight | Berat Maksimum (KG) |
| commission_rate | Tingkat Komisi (%) |
| insurance_enabled | Asuransi Aktif |
| insurance_rate | Rate Asuransi (%) |

### 5.2 Konfigurasi Sistem

Lokasi konfigurasi: `SystemConfig` model di database

| Key | Deskripsi |
|-----|-----------|
| base_price | Harga dasar default |
| price_per_kg | Harga per kg default |
| price_per_km | Harga per km default |
| insurance_rate | Rate asuransi (%) |

### 5.3 Best Practices Pengelolaan Tarif

1. **Strategi Penetapan Harga**
   - Harga dasar lebih tinggi untuk route jauh
   - Price per km untuk incentivize pengiriman jarak dekat
   - Price per kg kompetitor untuk pengiriman berat

2. **Manajemen Service Type**
   - ECONOMY: Untuk volume tinggi, margin kecil
   - REGULER: Standar dengan margin normal
   - EXPRESS: Premium service dengan margin tinggi
   - SAME_DAY: Highest margin untuk urgency

3. **Pertimbangan Kompetitif**
   - Bandingkan dengan kompetitor (JNE, J&T, SiCepat)
   - Sesuaikan berdasarkan segmen pasar
   - Pertimbangkan biaya operasional (bahan bakar, toll)

4. **Penyesuaian Dinamis**
   - Promo untuk route tertentu
   - Discount volume untuk customer tetap
   - Seasonal pricing (leb, hari besar)

---

## 6. Alur Pengguna (User Flow)

### 6.1 Pelanggan Menghitung Ongkir

1. Pelanggan membuka halaman `/rates` atau `/deliveries/create`
2. Memasukkan:
   - Kota asal (origin)
   - Kota tujuan (destination)
   - Berat paket (weight)
3. Sistem memanggil API `/api/customer/rates`
4. API mencari tarif yang sesuai di tabel `DeliveryRate`
5. Menghitung total biaya = basePrice + (pricePerKg × weight) + (pricePerKm × distance)
6. Menampilkan daftar tarif kepada pelanggan

### 6.2 Contoh Perhitungan

**Skenario:**
- Origin: Jakarta
- Destination: Bandung  
- Berat: 5 kg
- Service: REGULER
- Jarak: 150 km

**Tarif yang tersimpan:**
- basePrice: Rp 10.000
- pricePerKg: Rp 2.000
- pricePerKm: Rp 500

**Perhitungan:**
```
Biaya Dasar      = Rp 10.000
Biaya Berat      = 5 kg × Rp 2.000 = Rp 10.000
Biaya Jarak      = 150 km × Rp 500 = Rp 0 (tidak diterapkan)
───────────────────────────────
TOTAL            = Rp 20.000
```

**Jika menggunakan asuransi 0.5% dari nilai barang Rp 500.000:**
```
Asuransi = 0.5% × Rp 500.000 = Rp 2.500
TOTAL + Asuransi = Rp 22.500
```

---

## 7. Kesimpulan

### Ringkasan Faktor Biaya Ongkir:

1. **Base Price** - Harga tetap per pengiriman
2. **Berat Paket** - Dikalikan pricePerKg
3. **Jarak** - Dikalikan pricePerKm (jika diaktifkan)
4. **Tipe Layanan** - ECONOMY, REGULER, EXPRESS, SAME_DAY
5. **Layanan Tambahan** - Asuransi, COD, Packaging, dll

### Cara Admin Mengelola:

1. **Menambahkan Tarif Baru**: POST ke `/api/customer/rates`
2. **Memperbarui Tarif**: PUT ke endpoint yang sesuai
3. **Mengaktifkan/Menonaktifkan Tarif**: Ubah field `isActive`
4. **Konfigurasi Global**: Melalui `SystemConfig` atau halaman admin settings

---

*Terakhir diperbarui: 2026-03-19*

---

## 8. Fitur yang Belum Diimplementasikan

Berdasarkan analisis codebase, berikut adalah fitur yang **BELUM diimplementasikan** secara real:

### 8.1 Perhitungan Jarak Otomatis

| Status | Deskripsi |
|--------|-----------|
| ❌ **BELUM** | API eksternal untuk menghitung jarak (OpenRouteService/google-distance-api) perlu dikonfigurasi |
| ⚠️ **FALLBACK** | Menggunakan rumus Haversine jika API eksternal gagal (`app/api/deliveries/route/route.ts`) |
| ❌ **BELUM** | Perhitungan jarak real-time saat user memilih lokasi di map |

**Kode Fallback (baris 175-181 di `app/api/deliveries/route/route.ts`):**
```typescript
// Calculate approximate distance using Haversine formula
const R = 6371e3 // Earth's radius in meters
const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
distance = R * c
```

### 8.2 UI Manajemen Tarif untuk Admin

| Status | Deskripsi |
|--------|-----------|
| ❌ **BELUM** | Halaman khusus untuk mengelola DeliveryRate (CRUD lengkap) |
| ⚠️ **SEBAGIAN** | Hanya ada field di settings untuk konfigurasi global, tidak untuk per-route |
| ❌ **BELUM** | Import/export tarif dalam format Excel/CSV |

### 8.3 Perhitungan Biaya Tambahan

| Status | Deskripsi |
|--------|-----------|
| ⚠️ **SEBAGIAN** | Asuransi tersedia di API (`app/api/customer/insurance/route.ts`) tetapi belum terintegrasi penuh di form |
| ❌ **BELUM** | Penghitungan otomatis COD fee saat checkout |
| ❌ **BELUM** | Packaging cost dinamis berdasarkan ukuran/dimensi |
| ❌ **BELUM** | Priority handling fee |

### 8.4 Sistem Promo/Diskon

| Status | Deskripsi |
|--------|-----------|
| ⚠️ **SEBAGIAN** | Model Promotion ada di database, tapi belum terintegrasi penuh dengan perhitungan ongkir |
| ❌ **BELUM** | Auto-apply promo saat checkout berdasarkan minPurchase |

### 8.5 Fitur yang Sudah Berjalan

| Status | Deskripsi |
|--------|-----------|
| ✅ **SIAP** | Model DeliveryRate di database |
| ✅ **SIAP** | API `/api/customer/rates` untuk menghitung tarif |
| ✅ **SIAP** | Perhitungan: `basePrice + (pricePerKg × berat)` |
| ✅ **SIAP** | pricePerKm support (tetapi perlu distance sebagai parameter) |

### 8.6 Rekomendasi Implementasi

1. **Perhitungan Jarak Otomatis:**
   - Integrasikan OpenRouteService API atau Google Distance Matrix API
   - Atau gunakan library haversine untuk estimasi jarak berdasarkan koordinat

2. **Halaman Admin Rate Management:**
   - Buat halaman baru `app/admin/rates/page.tsx`
   - Fitur: List, Create, Edit, Delete, Import/Export

3. **Integrasi Biaya Tambahan:**
   - Auto-hitung COD fee saat isCOD = true
   - Auto-hitung insurance berdasarkan nilai barang
   - Packaging cost berdasarkan dimensi (opsional)
