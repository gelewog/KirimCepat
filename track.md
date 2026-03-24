# Analisis Masalah: Rute Tidak Tampil di Tracking Map

## Ringkasan Masalah
Jalur rute tidak tampil antara titik pengirim, penerima, dan lokasi kurir di halaman tracking OpenStreetMap.

---

## Temuan Analisis

### 1. **Komponen DeliveryMap.tsx**

#### Masalah Ditemukan:

**A. Urutan Koordinat Salah (Critical)**
```typescript
// Di fungsi addRouteToMap:
L.polyline(geometry, { ... })
```

Leaflet mengharapkan format `[lat, lng]`, tetapi OSRM API mengembalikan `[lng, lat]`.

Di `DeliveryMap.tsx` line 171-173, decode polyline OSRM menghasilkan:
```typescript
poly.push([lng / 1e5, lat / 1e5])  // Format: [lng, lat]
```

Namun Leaflet memerlukan:
```typescript
[lat, lng]  // Bukan [lng, lat]
```

**B. Fungsi addMarkers Tidak Menampilkan Courier Marker**
```typescript
// Hanya ada 2 marker: Pengirim dan Penerima
// Tidak ada marker untuk lokasi kurir (currentLocation)
```

**C. Sender Location Tidak Dilewatkan ke DeliveryMap**
Di `tracking/page.tsx` line ~530:
```tsx
<DeliveryMap
  currentLocation={delivery.currentLocation}
  route={delivery.route}
  // senderLocation TIDAK dilewatkan!
/>
```

**D. Fetch Route Menggunakan Koordinat Default**
Di `DeliveryMap.tsx` line 116-118:
```typescript
const startLat = senderLocation?.lat ?? -6.2088
const startLng = senderLocation?.lng ?? 106.8456
```
Jika `senderLocation` undefined, menggunakan koordinat default Jakarta.

---

### 2. **API Route (/api/deliveries/route/route.ts)**

#### Masalah Ditemukan:

**A. Decode Polyline Menghasilkan [lng, lat]**
```typescript
function decodePolyline(encoded: string): [number, number][] {
  // ...
  poly.push([lng / 1e5, lat / 1e5])  // [lng, lat] - SALAH untuk Leaflet!
}
```

OSRM API mengembalikan koordinat dalam format `[longitude, latitude]`, tetapi Leaflet memerlukan `[latitude, longitude]`.

**B. Tidak Ada Validasi Koordinat**
Tidak ada validasi apakah koordinat berada dalam rentang yang valid:
- Latitude: -90 hingga 90
- Longitude: -180 hingga 180

---

### 3. **Tracking Page (app/tracking/page.tsx)**

#### Masalah Ditemukan:

**A. senderLocation Tidak Dilewatkan**
```tsx
<DeliveryMap
  currentLocation={delivery.currentLocation}
  route={delivery.route}
  // senderLocation tidak ada!
/>
```

**B. Transformasi Data Tidak Menyertakan senderLocation**
Di line ~360-380, data ditransformasi tetapi `senderLocation` tidak dibuat:
```typescript
const transformedData: DeliveryData = {
  ...data,
  currentLocation: data.currentLatitude && data.currentLongitude ? { ... } : ...,
  route: { ... },
  // senderLocation tidak ada!
}
```

---

## Solusi yang Diperlukan

### 1. **Perbaiki Format Koordinat di API Route**

File: `app/api/deliveries/route/route.ts`

```typescript
// UBAH DARI:
poly.push([lng / 1e5, lat / 1e5])

// MENJADI:
poly.push([lat / 1e5, lng / 1e5])  // [lat, lng] untuk Leaflet
```

### 2. **Tambahkan senderLocation ke Tracking Page**

File: `app/tracking/page.tsx`

```typescript
const transformedData: DeliveryData = {
  ...data,
  // Tambahkan senderLocation
  senderLocation: hasSenderCoords ? {
    lat: data.senderLatitude,
    lng: data.senderLongitude
  } : undefined,
  
  currentLocation: data.currentLatitude && data.currentLongitude ? {
    lat: data.currentLatitude,
    lng: data.currentLongitude,
    address: data.destinationAddress || '',
    lastUpdate: new Date().toISOString()
  } : hasReceiverCoords ? {
    lat: data.receiverLatitude,
    lng: data.receiverLongitude,
    address: data.destinationAddress || 'Lokasi Penerima',
    lastUpdate: new Date().toISOString()
  } : undefined,
  
  route: { ... }
}
```

Dan update props DeliveryMap:
```tsx
<DeliveryMap
  currentLocation={delivery.currentLocation}
  route={delivery.route}
  senderLocation={delivery.senderLocation}
/>
```

### 3. **Tambahkan Courier Marker di DeliveryMap**

File: `components/tracking/DeliveryMap.tsx`

```typescript
const addMarkers = async (L: any) => {
  // ... existing sender & receiver markers ...

  // Tambahkan courier marker (currentLocation)
  if (currentLocation) {
    L.marker([currentLocation.lat, currentLocation.lng], {
      icon: L.divIcon({
        className: 'custom-marker',
        html: '<div style="background:#3b82f6;width:32px;height:32px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:16px;">🚚</div>',
        iconSize: [32, 32],
        iconAnchor: [16, 32]
      })
    }).addTo(mapRef.current)
    .bindPopup(`<b>🚚 Kurir</b><br>${currentLocation.address}`)
  }
}
```

### 4. **Tambahkan Validasi Koordinat**

File: `app/api/deliveries/route/route.ts`

```typescript
// Validasi koordinat
const isValidLat = (lat: number) => lat >= -90 && lat <= 90
const isValidLng = (lng: number) => lng >= -180 && lng <= 180

if (!isValidLat(parseFloat(startLat)) || !isValidLng(parseFloat(startLng))) {
  return NextResponse.json(
    { error: 'Koordinat tidak valid' },
    { status: 400 }
  )
}
```

---

## Daftar File yang Perlu Diperbaiki

| File | Masalah | Prioritas |
|------|---------|-----------|
| `app/api/deliveries/route/route.ts` | Decode polyline menghasilkan [lng, lat] | 🔴 Critical |
| `app/tracking/page.tsx` | senderLocation tidak dilewatkan | 🟠 High |
| `components/tracking/DeliveryMap.tsx` | Tidak ada courier marker | 🟠 High |
| `app/api/deliveries/route/route.ts` | Tidak ada validasi koordinat | 🟡 Medium |

---

## Langkah Testing Setelah Perbaikan

1. **Test API Route langsung:**
   ```bash
   curl "http://localhost:3000/api/deliveries/route?start_lat=-6.2088&start_lng=106.8456&end_lat=-6.1754&end_lng=106.9917"
   ```

2. **Verifikasi format geometry:**
   - Pastikan setiap point dalam format `[lat, lng]`
   - Contoh: `[-6.2088, 106.8456]` BUKAN `[106.8456, -6.2088]`

3. **Test di browser:**
   - Buka `/tracking?code=KRM202602ABC`
   - Verifikasi 3 marker tampil (Pengirim, Penerima, Kurir)
   - Verifikasi garis rute tampil antara ketiga titik

4. **Test dengan data real:**
   - Pastikan delivery memiliki `senderLatitude`, `senderLongitude`
   - Pastikan delivery memiliki `currentLatitude`, `currentLongitude`

---

## Kesimpulan

**Akar Masalah Utama:**
1. **Format koordinat terbalik** - OSRM mengembalikan `[lng, lat]`, Leaflet memerlukan `[lat, lng]`
2. **senderLocation tidak dilewatkan** ke komponen DeliveryMap
3. **Courier marker tidak ada** - hanya ada marker pengirim dan penerima

**Perbaikan Prioritas:**
1. ✅ Fix decode polyline di API route (swap lat/lng)
2. ✅ Tambahkan senderLocation ke tracking page
3. ✅ Tambahkan courier marker di DeliveryMap
