# Routing OSM untuk Aplikasi Pengiriman Barang

Dokumentasi teknis implementasi routing menggunakan OpenStreetMap dengan OpenRouteService.

## Daftar Isi

1. [Kesalahan Umum Saat Menampilkan Rute OSM](#kesalahan-umum)
2. [Arsitektur yang Benar](#arsitektur)
3. [Routing Engine yang Digunakan](#routing-engine)
4. [Contoh Request API](#contoh-request)
5. [Decode GeoJSON](#decode-geojson)
6. [Implementasi di Project Ini](#implementasi)

---

## 1. Kesalahan Umum Saat Menampilkan Rute OSM<a name="kesalahan-umum"></a>

### ❌ Kesalahan 1: Garis Lurus (Straight Polyline)

**Masalah:**
Banyak developer membuat polyline langsung dari titik A ke B tanpa menggunakan routing engine.

**Solusi:** Gunakan routing engine (OpenRouteService) untuk menghitung path berdasarkan jalan nyata.

---

### ❌ Kesalahan 2: Format Koordinat Terbalik

**Masalah:**
Leaflet/MapLibre menggunakan format `[lat, lng]`, GeoJSON menggunakan `[lng, lat]`.

**Solusi:** Pastikan konsistensi format di setiap layer.

---

## 2. Arsitektur yang Benar<a name="arsitektur"></a>

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js)                        │
│  ┌─────────────────┐    ┌─────────────────┐                     │
│  │  DeliveryMap   │    │  Leaflet        │                     │
│  │  Component     │    │  Map             │                     │
│  └────────┬────────┘    └─────────────────┘                     │
│           │                                                       │
│           │ 1. Request Route                                     │
│           │ ─────────────────────>                                │
│           │                       │                               │
│           │ 2. Return Geometry    │                               │
│           │ <─────────────────────│                               │
│           │                       │                               │
└───────────┼───────────────────────┼───────────────────────────────┘
            │                       │
            │ GET                   │ GeoJSON
            │ /api/deliveries/route│
            │                       │
┌───────────┼───────────────────────┼───────────────────────────────┐
│           ▼                       ▼          BACKEND (Next.js)    │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                   API Route Handler                           │ │
│  │              app/api/deliveries/route/route.ts              │ │
│  └────────────────────────┬────────────────────────────────────┘ │
│                           │                                        │
│                           │ Fetch from OpenRouteService            │
│                           ▼                                        │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                  OpenRouteService                             │ │
│  │                                                                  │ │
│  │  - Hitung path berdasarkan jalan (driving-car)               │ │
│  │  - Return GeoJSON LineString                                  │ │
│  │  - API Key: JWT token yang disediakan                        │ │
│  └──────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

---

## 3. Routing Engine yang Digunakan<a name="routing-engine"></a>

### OpenRouteService (Primary - Menggunakan API Key)

**Kelebihan:**
- ✅ API key JWT tersedia
- ✅ Gratis tier tersedia (2000 request/hari)
- ✅ API lengkap
- ✅ Support isochrone & matrix
- ✅ Indonesian coverage bagus
- ✅ Akurasi tinggi untuk Asia Tenggara

**Endpoint:**
```
https://api.openrouteservice.org/v2/directions/driving-car?api_key={JWT}&start={lng},{lat}&end={lng},{lat}
```

**Response Format:** GeoJSON
```json
{
  "type": "FeatureCollection",
  "features": [{
    "type": "Feature",
    "geometry": {
      "type": "LineString",
      "coordinates": [[lng, lat], [lng, lat], ...]
    },
    "properties": {
      "summary": {
        "distance": 12500,
        "duration": 1800
      }
    }
  }]
}
```

---

## 4. Contoh Request API<a name="contoh-request"></a>

### OpenRouteService Request

```bash
# Request ke OpenRouteService
curl "https://api.openrouteservice.org/v2/directions/driving-car?api_key=YOUR_JWT_TOKEN&start=106.8456,-6.2088&end=106.9917,-6.1754"
```

---

## 5. Decode GeoJSON<a name="decode-geojson"></a>

OpenRouteService mengembalikan format GeoJSON. Berikut fungsi decode:

```javascript
// Decode GeoJSON LineString ke [lat, lng] array
function decodeGeoJSON(geometry) {
  if (geometry.type === 'LineString') {
    // GeoJSON uses [lng, lat], convert to [lat, lng] for Leaflet
    return geometry.coordinates.map(coord => [coord[1], coord[0]])
  }
  return []
}

// Usage
const geometry = decodeGeoJSON(data.features[0].geometry)
```

### Render ke Leaflet:

```javascript
const geometry = decodeGeoJSON(route.geometry)

L.polyline(geometry, {
  color: '#3b82f6',      // Blue color
  weight: 5,             // Line width
  opacity: 0.9,         // Line opacity
  smoothFactor: 1        // Simplification
}).addTo(map)
```

---

## 6. Implementasi di Project Ini<a name="implementasi"></a>

### File yang Dimodifikasi:

1. **`app/api/deliveries/route/route.ts`** - API handler untuk routing
2. **`components/tracking/DeliveryMap.tsx`** - Komponen map dengan routing

### Routing Engine yang Digunakan:

| Engine | Status | Catatan |
|--------|--------|---------|
| OpenRouteService | ✅ Primary | Menggunakan JWT API key |
| Straight Line | ✅ Emergency Fallback | Hanya jika ORS gagal |

### Fitur:

✅ **OpenRouteService Integration** - Menggunakan JWT API key  
✅ **Straight Line Fallback** - Jika OpenRouteService gagal (emergency)  
✅ **Coordinate Format Fix** - Format [lat, lng] untuk Leaflet  
✅ **Retry Logic** - 3x retry jika request gagal  
✅ **Distance Calculation** - Haversine formula untuk fallback  
✅ **Error Handling** - User-friendly error messages  

### Cara Kerja:

```
1. User melihat peta pengiriman
2. DeliveryMap memanggil /api/deliveries/route
3. API memanggil OpenRouteService (dengan JWT API key)
4. OpenRouteService returns GeoJSON
5. API decode GeoJSON ke [lat, lng]
6. Frontend render polyline di Leaflet
7. Jika gagal → fallback ke straight line
```

---

## Referensi

- [OpenRouteService Documentation](https://openrouteservice.org/)
- [Leaflet Polyline](https://leafletjs.com/reference.html#polyline)
