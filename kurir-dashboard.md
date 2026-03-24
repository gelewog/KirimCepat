# Courier Dashboard Audit Report

## Ringkasan

Audit ini dilakukan terhadap komponen React/Next.js Courier Dashboard yang terletak di [`app/courier/dashboard/page.tsx`](app/courier/dashboard/page.tsx) beserta API endpoints terkait ([`app/api/courier/dashboard/route.ts`](app/api/courier/dashboard/route.ts) dan [`app/api/courier/jobs/route.ts`](app/api/courier/jobs/route.ts)).

**Kesimpulan Umum:** Dashboard memiliki beberapa bug kritis yang mempengaruhi fungsionalitas inti dan sejumlah masalah medium/minor yang perlu diperbaiki sebelum production deployment. Particularly critical is the status mismatch between the frontend and backend which will cause data filtering to fail completely.

---

## Temuan 🔴 Critical

### 1. Status Job Tidak Sesuai dengan Type Definition

**Lokasi:** [`app/courier/dashboard/page.tsx:387-391`](app/courier/dashboard/page.tsx:387)

**Masalah:** Kode menggunakan nilai status yang TIDAK ada dalam type `DeliveryStatus`:

```javascript
// Kode saat ini (SALAH):
const available = data.filter((j) => 
  ['MENUNGGU', 'DITUGASKAN'].includes(j.status)  // ❌ 'MENUNGGU' tidak ada!
)
const active = data.filter((j) => 
  ['DITERIMA', 'DALAM_PERJALANAN'].includes(j.status)  // ❌ 'DITERIMA' tidak ada!
)
```

**Type Definition yang benar** (dari [`hooks/types/courier-maps.ts`](hooks/types/courier-maps.ts)):
```typescript
export type DeliveryStatus = 'PENDING' | 'DITUGASKAN' | 'DIAMBIL' | 'DALAM_PERJALANAN' | 'SEDANG_DIKIRIM' | 'MENUJU_TUJUAN' | 'TERKIRIM' | 'GAGAL'
```

**Dampak:** Filter job akan SELALU mengembalikan array kosong karena tidak ada job yang cocok dengan status 'MENUNGGU' dan 'DITERIMA'. Seluruh job akan hilang dari tampilan.

**Perbaikan:**
```javascript
// Perbaiki status di fetchJobs function:
const available = data.filter((j) => 
  ['PENDING', 'DITUGASKAN'].includes(j.status)
)
const active = data.filter((j) => 
  ['DIAMBIL', 'DALAM_PERJALANAN', 'SEDANG_DIKIRIM', 'MENUJU_TUJUAN'].includes(j.status)
)
```

### 2. API Dashboard Menggunakan Status Berbeda Lagi

**Lokasi:** [`app/api/courier/dashboard/route.ts:40-44`](app/api/courier/dashboard/route.ts:40)

**Masalah:** Backend API juga menggunakan status yang berbeda:

```javascript
// API route (SALAH):
const activeJobs = allDeliveries.filter(d => 
  ['DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN'].includes(d.status)
).length
```

**Dampak:** Inkonsistensi antara frontend dan backend menyebabkan tidak ada data yang cocok.

**Perbaikan:**
```javascript
// Perbaiki di API route:
const activeJobs = allDeliveries.filter(d => 
  ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'SEDANG_DIKIRIM', 'MENUJU_TUJUAN'].includes(d.status)
).length
```

### 3. Missing Dependency dalam useEffect

**Lokasi:** [`app/courier/dashboard/page.tsx:456-472`](app/courier/dashboard/page.tsx:456)

**Masalah:**
```javascript
useEffect(() => {
  if (status === 'unauthenticated') {
    router.push('/login')
  } else if (status === 'authenticated' && !initialFetchDone.current) {
    initialFetchDone.current = true
    fetchDashboardStats()  // ❌ Tidak ada di dependency array
    fetchJobs()            // ❌ Tidak ada di dependency array
  }
  // ...
}, [status, router])  // ❌ Missing: fetchDashboardStats, fetchJobs
```

**Dampak:** Potential stale closure, fungsi tidak akan update jika berubah, dan ESLint warning.

**Perbaikan:**
```javascript
useEffect(() => {
  if (status === 'unauthenticated') {
    router.push('/login')
  } else if (status === 'authenticated' && !initialFetchDone.current) {
    initialFetchDone.current = true
    fetchDashboardStats()
    fetchJobs()
  }
}, [status, router, fetchDashboardStats, fetchJobs])
```

### 4. Pull-to-Refresh Race Condition

**Lokasi:** [`app/courier/dashboard/page.tsx:371-377`](app/courier/dashboard/page.tsx:371)

**Masalah:**
```javascript
const touchMove = (e: React.TouchEvent) => {
  const currentY = e.touches[0].clientY
  if (currentY > startY + 100 && window.scrollY === 0) {
    setPullToRefresh(true)
    handleRefresh()  // ❌ Dapat dipanggil berkali-kali tanpa debounce
  }
}
```

**Dampak:** 
- Refresh dapat dipicu berkali-kali saat user scroll perlahan
- Multiple rapid API calls
- UI indicator berkedip tidak menentu

**Perbaikan:**
```javascript
const [isRefreshing, setIsRefreshing] = useState(false)

const touchMove = useCallback((e: React.TouchEvent) => {
  const currentY = e.touches[0].clientY
  if (currentY > startY + 100 && window.scrollY === 0 && !isRefreshing) {
    setPullToRefresh(true)
    setIsRefreshing(true)
    handleRefresh()
    // Reset setelah timeout
    setTimeout(() => setIsRefreshing(false), 2000)
  }
}, [startY, isRefreshing, handleRefresh])
```

### 5. Online Status Tidak Pernah Di-update

**Lokasi:** [`app/courier/dashboard/page.tsx:360`](app/courier/dashboard/page.tsx:360)

**Masalah:**
```javascript
const [onlineStatus, setOnlineStatus] = useState(true)  // ❌ Selalu true
```

**Dampak:** Status online/offline selalu menampilkan "Online" meskipun user sedang offline.

**Perbaikan:**
```javascript
import { useNetworkStatus } from '@/hooks/useBattery'

export default function CourierDashboard() {
  const isOnline = useNetworkStatus()  // ✅ Gunakan hook yang ada
  
  // Di render:
  {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
  {isOnline ? 'Online' : 'Offline'}
}
```

---

## Temuan 🟠 Medium

### 6. Filter Button Tidak Berfungsi

**Lokasi:** [`app/courier/dashboard/page.tsx:603-629`](app/courier/dashboard/page.tsx:603)

**Masalah:** User dapat klik filter buttons (All, Active, Available, Completed) tapi tidak ada logika untuk menggunakan `selectedFilter`:

```javascript
const [selectedFilter, setSelectedFilter] = useState('all')

// Filter options ditampilkan:
{['all', 'active', 'available', 'completed'].map((filter) => (
  <button onClick={() => setSelectedFilter(filter)}>
    {filter}
  </button>
))}

// Tapi filteredJobs tidak memperhitungkan selectedFilter!
const filteredJobs = (jobs: Delivery[]) => {
  if (!searchQuery) return jobs
  return jobs.filter(job => ...)
}
```

**Dampak:** Filter button hanya mengubah state tapi tidak memfilter data.

**Perbaikan:**
```javascript
const getFilteredJobs = useCallback((jobs: Delivery[]) => {
  let filtered = jobs
  
  // Apply search query
  if (searchQuery) {
    filtered = filtered.filter(job => 
      job.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.receiverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.destinationAddress.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }
  
  // Apply status filter
  if (selectedFilter !== 'all') {
    filtered = filtered.filter(job => {
      switch (selectedFilter) {
        case 'active':
          return ['DIAMBIL', 'DALAM_PERJALANAN', 'SEDANG_DIKIRIM', 'MENUJU_TUJUAN'].includes(job.status)
        case 'available':
          return ['PENDING', 'DITUGASKAN'].includes(job.status)
        case 'completed':
          return job.status === 'TERKIRIM'
        default:
          return true
      }
    })
  }
  
  return filtered
}, [searchQuery, selectedFilter])
```

### 7. Quick Actions Buttons Tidak Berfungsi

**Lokasi:** [`app/courier/dashboard/page.tsx:779-797`](app/courier/dashboard/page.tsx:779)

**Masalah:** Button Navigasi, Call, dan Chat tidak memiliki onClick handler:

```javascript
<button className="...">  // ❌ Tidak ada onClick
  <Map className="w-5 h-5 text-green-500 mb-1" />
  <span className="text-xs...">Navigasi</span>
</button>

<button className="...">  // ❌ Tidak ada onClick
  <Phone className="w-5 h-5 text-purple-500 mb-1" />
  <span className="text-xs...">Call</span>
</button>

<button className="...">  // ❌ Tidak ada onClick
  <MessageCircle className="w-5 h-5 text-yellow-500 mb-1" />
  <span className="text-xs...">Chat</span>
</button>
```

**Dampak:** Fitur utama non-functional, user experience buruk.

**Perbaikan:**
```javascript
const handleNavigation = useCallback(() => {
  if (activeJobs.length > 0) {
    const job = activeJobs[0]
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(job.destinationAddress)}`
    window.open(url, '_blank')
  }
}, [activeJobs])

const handleCall = useCallback(() => {
  if (activeJobs.length > 0) {
    const phone = activeJobs[0].receiverPhone
    window.location.href = `tel:${phone}`
  }
}, [activeJobs])

// Di render:
<button onClick={handleNavigation} className="...">
  <Map className="w-5 h-5 text-green-500 mb-1" />
  <span className="text-xs...">Navigasi</span>
</button>

<button onClick={handleCall} className="...">
  <Phone className="w-5 h-5 text-purple-500 mb-1" />
  <span className="text-xs...">Call</span>
</button>
```

### 8. Race Condition Antara fetchJobs dan fetchDashboardStats

**Lokasi:** [`app/courier/dashboard/page.tsx:379-451`](app/courier/dashboard/page.tsx:379)

**Masalah:** Kedua fetch dipanggil paralel tanpa koordinasi:

```javascript
const handleRefresh = () => {
  fetchJobs(true)        // ❌ Dipanggil paralel
  fetchDashboardStats()  // ❌ Dipanggil paralel
}
```

**Dampak:** 
- Tidak ada loading state yang akurat
- Stats dan jobs bisa tidak sinkron
- Jika satu gagal, yang lain tetap jalan

**Perbaikan:**
```javascript
const handleRefresh = useCallback(async () => {
  setRefreshing(true)
  try {
    await Promise.all([fetchJobs(true), fetchDashboardStats()])
  } catch (error) {
    console.error('Refresh failed:', error)
  } finally {
    setRefreshing(false)
    setPullToRefresh(false)
  }
}, [fetchJobs, fetchDashboardStats])
```

### 9. Battery Fallback Tidak Realistis

**Lokasi:** [`app/courier/dashboard/page.tsx:361-362`](app/courier/dashboard/page.tsx:361)

**Masalah:**
```javascript
const battery = useBattery()
const batteryLevel = battery.supported ? battery.level : 85  // ❌ Hardcoded 85%
```

**Dampak:** Menampilkan 85% bahkan saat battery API tidak tersedia, mislead user.

**Perbaikan:**
```javascript
const battery = useBattery()
const batteryLevel = battery.supported ? battery.level : null  // ✅ Tampilkan kosong jika tidak tersedia
const batteryDisplay = batteryLevel !== null ? `${batteryLevel}%` : 'N/A'

// Di render:
{batteryDisplay}
{battery.charging && ' ⚡'}
```

### 10. Error Boundary Tidak Ada

**Masalah:** Tidak ada error boundary untuk menangani render errors.

**Dampak:** Satu component error dapat crash seluruh dashboard.

**Perbaikan:** Tambahkan ErrorBoundary wrapper:
```javascript
// Buat ErrorBoundary component
function DashboardErrorBoundary({ children }) {
  const [hasError, setHasError] = useState(false)
  
  useEffect(() => {
    const handleError = () => setHasError(true)
    window.addEventListener('error', handleError)
    return () => window.removeEventListener('error', handleError)
  }, [])
  
  if (hasError) {
    return (
      <div className="p-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-2" />
        <p>Terjadi kesalahan. Silakan refresh halaman.</p>
        <button onClick={() => window.location.reload()}>Refresh</button>
      </div>
    )
  }
  
  return children
}
```

---

## Temuan 🟢 Minor

### 11. filteredJobs Dipanggil Multiple Times Tanpa Memoization

**Lokasi:** [`app/courier/dashboard/page.tsx:698-768`](app/courier/dashboard/page.tsx:698)

**Masalah:** `filteredJobs(activeJobs)` dipanggil 4+ kali per render tanpa useMemo.

**Dampak:** Performance degradation dengan banyak job.

**Perbaikan:**
```javascript
const filteredActiveJobs = useMemo(() => 
  filteredJobs(activeJobs), 
  [activeJobs, searchQuery, selectedFilter]
)

const filteredAvailableJobs = useMemo(() => 
  filteredJobs(availableJobs), 
  [availableJobs, searchQuery, selectedFilter]
)
```

### 12. Komponen MessageCircle Didefinisikan Manual

**Lokasi:** [`app/courier/dashboard/page.tsx:802-818`](app/courier/dashboard/page.tsx:802)

**Masalah:** Icon sudah tersedia di lucide-react tapi didefinisikan manual.

**Dbaikan:** Import dari lucide-react:
```javascript
// Hapus definisi manual MessageCircle
// Tambahkan ke import:
import { 
  // ... existing imports
  MessageCircle  // ✅ Sudah ada di lucide-react
} from 'lucide-react'
```

### 13. Framer Motion Overkill

**Lokasi:** Multiple locations

**Masalah:** Too many motion components dapat cause performance issues di mobile.

**Dbaikan:** Kurangi animasi untuk mobile:
```javascript
// Gunakan preferReducedMotion
const shouldReduceMotion = useReducedMotion()

// Atau nonaktifkan untuk mobile
const motionProps = isMobile ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 } }
```

### 14. Hardcoded Filter Labels

**Lokasi:** [`app/courier/dashboard/page.tsx:613`](app/courier/dashboard/page.tsx:613)

**Masalah:**
```javascript
{['all', 'active', 'available', 'completed'].map((filter) => (
  <button>
    {filter.charAt(0).toUpperCase() + filter.slice(1)}  // ❌ "Active", bukan "Aktif"
  </button>
))}
```

**Dbaikan:**
```javascript
const filterLabels = {
  all: 'Semua',
  active: 'Aktif',
  available: 'Tersedia',
  completed: 'Selesai'
}

{Object.entries(filterLabels).map(([key, label]) => (
  <button key={key}>
    {label}
  </button>
))}
```

### 15. Type Safety Issues

**Lokasi:** [`app/courier/dashboard/page.tsx:267`](app/courier/dashboard/page.tsx:267)

**Masalah:**
```javascript
function StatsCard({ icon: Icon, label, value, change, color, bgColor }: any) {
  //                    ^^^^ Menggunakan any
```

**Dbaikan:**
```javascript
interface StatsCardProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  change?: string
  color: string
  bgColor: string
}

function StatsCard({ icon: Icon, label, value, change, color, bgColor }: StatsCardProps)
```

---

## Bug Potensial

### 16. Null/Undefined Safety di JobCard

**Lokasi:** [`app/courier/dashboard/page.tsx:135-241`](app/courier/dashboard/page.tsx:135)

**Masalah:** Akses properties tanpa null check:
```javascript
<p className="text-sm font-medium ...">{job.senderName}</p>
<p className="text-xs ...">{job.senderAddress}</p>  // ❌ Bisa undefined
<p className="text-sm font-medium ...">{job.receiverName}</p>
<p className="text-xs ...">{job.destinationAddress}</p>  // ❌ Bisa undefined
```

**Dampak:** Crash jika data tidak lengkap.

**Perbaikan:**
```javascript
<p className="text-sm font-medium ...">{job.senderName || '-'}</p>
<p className="text-xs ...">{job.senderAddress || 'Alamat tidak tersedia'}</p>
<p className="text-sm font-medium ...">{job.receiverName || '-'}</p>
<p className="text-xs ...">{job.destinationAddress || 'Alamat tidak tersedia'}</p>
```

### 17. API Error Handling Tidak Lengkap

**Lokasi:** [`app/courier/dashboard/page.tsx:379-407`](app/courier/dashboard/page.tsx:379)

**Masalah:** Tidak ada handling untuk non-OK response dengan body kosong:

```javascript
const response = await fetch('/api/courier/jobs', { cache: 'no-store' })
const data: Delivery[] = await response.json()  // ❌ Bisa error jika response tidak OK
```

**Dbaikan:**
```javascript
if (!response.ok) {
  const errorData = await response.json().catch(() => ({}))
  showError(errorData.error || 'Gagal memuat data pekerjaan')
  return
}
```

### 18. Empty State Tidak Ada untuk Active Jobs

**Lokasi:** [`app/courier/dashboard/page.tsx:697-725`](app/courier/dashboard/page.tsx:697)

**Masalah:** Jika `filteredJobs(activeJobs).length === 0`, tidak ada pesan empty state.

**Dbaikan:**
```javascript
{filteredActiveJobs.length === 0 ? (
  <div className="text-center py-8 text-gray-500">
    <Truck className="w-12 h-12 mx-auto mb-2 text-gray-300" />
    <p>Tidak ada job aktif</p>
  </div>
) : (
  filteredActiveJobs.map(...)
)}
```

---

## Performance Issues

### 19. Re-render Berlebihan

**Masalah:** 
- State `pullToRefresh` trigger full re-render
- `filteredJobs` function recreated setiap render
- Multiple conditional renders dengan AnimatePresence

**Solusi:** Gunakan React.memo dan useCallback:
```javascript
const JobCard = memo(function JobCard({ job, onTap, priority = false }) {
  // ... component code
})

const filteredJobs = useCallback((jobs: Delivery[]) => {
  // ... filter logic
}, [searchQuery])
```

### 20. Memory Leak Potensial

**Lokasi:** [`app/courier/dashboard/page.tsx:467-471`](app/courier/dashboard/page.tsx:467)

**Masalah:** setInterval tidak dibersihkan dengan benar saat component unmount selama refresh:

```javascript
const timer = setInterval(() => {
  setCurrentTime(new Date())
}, 60000)

return () => clearInterval(timer)  // ✅ Ini sudah benar
```

**Catatan:** Ini sudah di-handle dengan benar, tidak ada memory leak.

---

## UX Issues

### 21. Skeleton Loading Tidak Konsisten

**Lokasi:** [`app/courier/dashboard/page.tsx:495-523`](app/courier/dashboard/page.tsx:495)

**Masalah:** Skeleton hanya menampilkan 3 JobCardSkeleton, tapi mungkin lebih banyak job.

**Dbaikan:**
```javascript
const JobCardSkeleton = () => {/* ... */}
const skeletons = Array.from({ length: Math.min(5, stats.activeJobs || 3) })
  .map((_, i) => <JobCardSkeleton key={i} />)
```

### 22. Pull-to-Refresh Indicator Kurang Jelas

**Lokasi:** [`app/courier/dashboard/page.tsx:531-544`](app/courier/dashboard/page.tsx:531)

**Masalah:** Indicator hanya text "Memuat ulang..." tanpa progress indication.

**Dbaikan:**
```javascript
{pullToRefresh && (
  <motion.div className="...">
    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
    <span>Memuat ulang...</span>
    {/* Tambahkan progress indicator jika perlu */}
  </motion.div>
)}
```

### 23. Stats Horizontal Scroll Tidak Smooth

**Lokasi:** [`app/courier/dashboard/page.tsx:632`](app/courier/dashboard/page.tsx:632)

**Masalah:** `overflow-x-auto` tanpa momentum scrolling di iOS.

**Dbaikan:**
```javascript
<div className="flex gap-3 overflow-x-auto pb-2 -mx-3 px-3 scrollbar-hide snap-x">
  <StatsCard className="snap-start" ... />
</div>

/* CSS */
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
```

---

## Security Notes

### 24. XSS Risk - Data Display Tanpa Sanitization

**Lokasi:** Multiple locations

**Masalah:** Data dari API langsung ditampilkan tanpa sanitization:
```javascript
<p>{job.senderName}</p>  // ❌ Bisa contain malicious script
```

**Catatan:** React secara default escape konten, tapi perlu waspadai jika menggunakan dangerouslySetInnerHTML.

### 25. API Auth Handling

**Lokasi:** [`app/api/courier/jobs/route.ts:9-16`](app/api/courier/jobs/route.ts:9)

**Catatan:** API sudah memiliki authorization check yang tepat:
```javascript
if (!session || session.user.role !== 'COURIER') {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

---

## Rekomendasi Perbaikan

### Priority 1 - Segera Perbaiki (Blocking Bugs)

1. **Fix Status Mismatch** - Ini adalah bug paling kritis yang membuat seluruh fitur tidak berfungsi
2. **Fix Pull-to-Refresh** - Race condition dapat membanjiri API
3. **Fix Filter Button** - Fitur penting tidak berfungsi

### Priority 2 - Tinggi

4. **Add useMemo untuk filteredJobs** - Performance
5. **Fix Online Status** - UX mislead
6. **Implement Quick Actions** - Fitur utama non-functional
7. **Add Error Boundary** - Robustness

### Priority 3 - Medium

8. **Type Safety** - Maintainability
9. **Null Safety** - Crash prevention
10. **Skeleton Loading** - UX improvement

### Priority 4 - Low

11. **Animation Reduction** - Performance di low-end devices
12. **i18n Labels** - Konsistensi bahasa
13. **Code Cleanup** - Remove duplicate code

---

## Mermaid Diagram - Data Flow

```mermaid
graph TD
    A[User Loads Dashboard] --> B{Auth Status}
    B -->|Unauthenticated| C[Redirect to /login]
    B -->|Authenticated| D[fetchDashboardStats]
    B -->|Authenticated| E[fetchJobs]
    
    D --> F[Update stats state]
    E --> G[Filter by Status]
    G --> H[availableJobs: PENDING, DITUGASKAN]
    G --> I[activeJobs: DIAMBIL, DALAM_PERJALANAN]
    
    F --> J[Render Stats Cards]
    H --> K[Render Available Jobs]
    I --> L[Render Active Jobs]
    
    M[Pull to Refresh] --> N[fetchJobs + fetchDashboardStats]
    N --> F
    N --> E
    
    style A fill:#ff6b6b
    style D fill:#feca57
    style E fill:#feca57
    style G fill:#ff6b6b
```

---

## Files yang Diperiksa

| File | Line Count | Purpose |
|------|------------|---------|
| [`app/courier/dashboard/page.tsx`](app/courier/dashboard/page.tsx) | 818 | Main dashboard UI |
| [`app/api/courier/dashboard/route.ts`](app/api/courier/dashboard/route.ts) | 170 | Dashboard stats API |
| [`app/api/courier/jobs/route.ts`](app/api/courier/jobs/route.ts) | 77 | Jobs list API |
| [`hooks/useApiWithRetry.ts`](hooks/useApiWithRetry.ts) | 226 | Retry hook |
| [`hooks/useBattery.ts`](hooks/useBattery.ts) | 104 | Battery status hook |
| [`components/toast/ToastProvider.tsx`](components/toast/ToastProvider.tsx) | 203 | Toast notifications |

---

**Tanggal Audit:** 2026-03-22  
**Auditor:** Senior Software Engineer / QA Engineer / Product Auditor  
**Versi:** 1.0
