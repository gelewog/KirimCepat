# Test Utilities - Mock Location

Modul ini digunakan untuk mensimulasikan posisi GPS kurir yang bergerak di peta. Berguna untuk testing dan development.

## Cara Penggunaan

### 1. Import di Halaman Maps

```tsx
// Di app/courier/jobs/[id]/maps/page.tsx
import { MockLocationDemo, useMockLocationFromURL } from '@/utils/test'
```

### 2. Tambahkan Kondisi untuk Mock Location

```tsx
// Di dalam komponen halaman
const { isEnabled } = useMockLocationFromURL()

// Jika mock enabled, gunakan location dari mock
const { currentLocation, play, pause, stop } = useMockLocation({
  route: [
    [-6.2088, 106.8456], // Titik awal
    [-6.2100, 106.8470],
    // ... titik-titik lainnya
  ],
  speed: 40, // km/h
  updateInterval: 1000 // ms
})
```

### 3. Tampilkan UI Kontrol (Opsional)

```tsx
{isEnabled && (
  <MockLocationDemo 
    onLocationUpdate={(loc) => {
      // Update location ke map
    }}
  />
)}
```

## Cara Mengaktifkan

Tambahkan parameter URL untuk mengaktifkan mock location:

```
http://localhost:3000/courier/jobs/[id]/maps?mockLocation=true
```

### Parameter URL

| Parameter | Default | Deskripsi |
|-----------|---------|-----------|
| mockLocation | false | Aktifkan mock location |
| speed | 30 | Kecepatan dalam km/h |
| interval | 1000 | Interval update dalam ms |
| deviation | true | Tambah deviasi GPS |
| range | 10 | Range deviasi dalam meter |

### Contoh

```
# Kecepatan 40km/h, update setiap 500ms
?mockLocation=true&speed=40&interval=500

# Tanpa deviasi GPS (lebih akurat)
?mockLocation=true&deviation=false
```

## API

### useMockLocation(config)

Hook untuk menghasilkan location updates.

**Config:**
- `route`: Array of [lat, lng] - Rute yang akan dilalui
- `speed`: Kecepatan dalam km/h (default: 30)
- `updateInterval`: Interval update dalam ms (default: 1000)
- `addDeviation`: Tambah deviasi GPS (default: true)
- `deviationRange`: Range deviasi dalam meter (default: 10)

**Returns:**
- `isPlaying`: Status apakah simulasi berjalan
- `currentIndex`: Index titik saat ini
- `totalPoints`: Total titik dalam rute
- `progress`: Progress dalam persen (0-100)
- `currentLocation`: { lat, lng, accuracy, heading, speed }
- `play()`: Mulai simulasi
- `pause()`: Jeda simulasi
- `stop()`: Hentikan dan reset
- `jumpTo(index)`: Lompat ke titik tertentu
- `setSpeed(speed)`: Ubah kecepatan

### MockLocationDemo

Komponen UI untuk kontrol simulasi.

## Menghapus

Untuk menghapus modul testing:

1. Hapus import dari halaman
2. Hapus penggunaan hook dan komponen
3. Hapus folder `utils/test/`

## Catatan

- Modul ini hanya untuk development/testing
- Jangan deploy ke production
- Mock location menggunakan koordinat dummy - sesuaikan dengan rute sebenarnya
