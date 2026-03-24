 Setelah menganalisis dengan sangat kritis halaman /admin/couriers, berikut adalah temuan saya tentang LOGIKA    
    YANG SALAH DALAM UX/UI:

    ---

    ## ✅ STATUS PERBAIKAN

    Semua 10 masalah UX/UI telah diperbaiki pada file `app/admin/couriers/page.tsx`:

    | No | Issue | Status |
    |----|-------|--------|
    | 1 | Row click vs checkbox conflict | ✅ FIXED - Ditambahkan tombol view terpisah, row click dihapus |
    | 2 | No actions for rejected/suspended | ✅ FIXED - Ditambahkan tombol reverify, suspend, activate untuk semua status |
    | 3 | No bulk approve validation | ✅ FIXED - Ditambahkan validasi hanya kurir pending yang bisa diverifikasi |
    | 4 | Clickable stats cards (non-functional) | ✅ FIXED - Stats cards sekarang clickable dan men-filter table |
    | 5 | Reject reason optional (unclear) | ✅ FIXED - Alasan wajib diisi, ditambahkan template alasan |
    | 6 | Pagination not reset on filter | ✅ FIXED - Ditambahkan useEffect untuk reset pagination |
    | 7 | No quick actions in detail modal | ✅ FIXED - Ditambahkan tombol aksi di header modal detail |
    | 8 | Search not debounced | ✅ FIXED - Ditambahkan debounce 300ms untuk search |
    | 9 | No loading state in confirm | ✅ FIXED - Ditambahkan loading spinner di tombol konfirmasi |
    | 10 | No sorting | ✅ FIXED - Ditambahkan sorting untuk nama dan performa |

    ---

    🔍 AUDIT KRITIS: LOGIKA UX/UI YANG SALAH - HALAMAN ADMIN COURIERS

    > **CATATAN: Semua masalah di bawah ini sudah diperbaiki!**
    > Silakan lihat bagian "STATUS PERBAIKAN" di atas untuk informasi lengkap.

    🚨 MASALAH CRITICAL

    1. ROW CLICK vs CHECKBOX CONFLICT 🔴
    Lokasi: Table row dan checkbox

    Masalah:

      1 // Row click untuk detail
      2 onClick={() => {
      3   setSelectedCourier(courier)
      4   setShowDetailModal(true)
      5 }}
      6 
      7 // Tapi checkbox punya stopPropagation
      8 <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
      9   <input type="checkbox" ... />
     10 </td>

    Logika yang Salah:
     - User klik row → Buka detail modal ✅
     - User klik checkbox untuk select → Checkbox berfungsi, TAPI row juga ter-klik → MODAL DETAIL TERBUKA!
     - Konflik: User tidak bisa select courier untuk bulk action tanpa membuka detail modal

    Dampak UX:
     - User frustrasi karena ingin select multiple couriers untuk bulk approve, tapi yang terbuka malah detail modal     - Bulk approve feature jadi tidak usable
     - User harus klik checkbox dengan sangat hati-hati, kalau meleset sedikit → modal terbuka

    ---

    2. ACTION BUTTONS HANYA UNTUK PENDING COURIERS 🔴
    Lokasi: Action column

    Masalah:

     1 {!courier.isVerified && courier.user.status === 'ACTIVE' && (
     2   // Show approve/reject buttons
     3 )}
     4 {courier.isVerified && (
     5   // Show "Terverifikasi {date}" text
     6 )}

    Logika yang Salah:
     - Courier yang REJECTED atau SUSPENDED → TIDAK ADA ACTION BUTTONS!
     - Admin tidak bisa:
       - Re-verify courier yang sebelumnya rejected
       - Suspend courier yang verified
       - Activate courier yang suspended

    Dampak UX:
     - Courier yang ditolak tidak bisa diperbaiki datanya dan submit ulang
     - Courier yang verified tidak bisa di-suspend jika ada masalah
     - Status workflow tidak reversible

    Seharusnya:

      1 // Menu dropdown untuk semua couriers
      2 {courier.isVerified ? (
      3   <DropdownMenu>
      4     <MenuItem>Suspend</MenuItem>
      5     <MenuItem>View Details</MenuItem>
      6   </DropdownMenu>
      7 ) : courier.user.status === 'REJECTED' ? (
      8   <DropdownMenu>
      9     <MenuItem>Re-verify</MenuItem>
     10     <MenuItem>View Details</MenuItem>
     11   </DropdownMenu>
     12 ) : (
     13   // Show approve/reject buttons
     14 )}

    ---

    3. BULK APPROVE TIDAK ADA VALIDASI 🟡
    Lokasi: handleBulkApprove

    Masalah:

     1 const handleBulkApprove = async () => {
     2   if (selectedCouriers.length === 0) return
     3 
     4   const selectedCourierData = couriers.filter(c => selectedCouriers.includes(c.id))
     5   // ... langsung approve tanpa validasi
     6 }

    Logika yang Salah:
     - Tidak ada validasi apakah courier yang dipilih masih status PENDING
     - User bisa select courier yang sudah VERIFIED atau REJECTED
     - Bulk approve akan tetap diproses meski courier tidak eligible

    Dampak UX:
     - Admin tidak sengaja select courier yang sudah verified
     - API error atau data corruption
     - Tidak ada feedback kenapa courier tertentu tidak bisa di-bulk approve

    Seharusnya:

      1 const handleBulkApprove = async () => {
      2   const pendingOnly = selectedCouriers.filter(id => {
      3     const courier = couriers.find(c => c.id === id)
      4     return !courier.isVerified && courier.user.status === 'ACTIVE'
      5   })
      6 
      7   if (pendingOnly.length === 0) {
      8     alert('Tidak ada kurir pending yang dipilih')
      9     return
     10   }
     11 
     12   if (pendingOnly.length !== selectedCouriers.length) {
     13     alert(`${selectedCouriers.length - pendingOnly.length} kurir tidak eligible untuk verifikasi`)
     14   }
     15   // ... proceed with pendingOnly
     16 }

    ---

    4. STATS CARD CLICKABLE TAPI TIDAK BERFUNGSI 🟡
    Lokasi: Statistics cards

    Masalah:

     1 <motion.div
     2   whileHover={{ y: -4 }}
     3   className="... cursor-pointer"  // ← Ada cursor-pointer!
     4 >

    Logika yang Salah:
     - Cards punya cursor-pointer dan hover effect
     - TAPI tidak ada onClick handler
     - User klik → tidak terjadi apa-apa

    Dampak UX:
     - User expect stats card akan filter table (seperti issues page)
     - User kecewa karena klik tidak melakukan apa-apa
     - Inconsistent dengan pattern di halaman issues yang stats-nya clickable

    Seharusnya:

     1 // Option 1: Remove cursor-pointer jika memang tidak clickable
     2 className="... cursor-default"
     3 
     4 // Option 2: Make it functional
     5 onClick={() => {
     6   setFilterStatus('verified') // atau status yang sesuai
     7 }}

    ---

    5. REJECT MODAL - ALASAN OPSIONAL TAPI TIDAK JELAS 🟡
    Lokasi: Reject modal

    Masalah:

     1 <textarea
     2   value={rejectReason}
     3   onChange={(e) => setRejectReason(e.target.value)}
     4   placeholder="Berikan alasan penolakan (opsional)..."
     5 />

    Logika yang Salah:
     - Placeholder bilang "(opsional)"
     - TAPI tidak ada indikasi visual apakah required atau tidak
     - User bisa reject tanpa alasan, lalu courier tidak tahu kenapa ditolak
     - Tidak ada validation atau warning

    Dampak UX:
     - Courier ditolak tanpa penjelasan → frustrasi
     - Admin tidak track pattern penolakan
     - Tidak ada audit trail yang jelas

    Seharusnya:

      1 // Option 1: Make it required
      2 if (!rejectReason.trim()) {
      3   alert('Alasan penolakan wajib diisi')
      4   return
      5 }
      6 
      7 // Option 2: Provide templates
      8 <div className="space-y-2">
      9   <p className="text-sm text-gray-500">Template alasan:</p>
     10   <div className="flex flex-wrap gap-2">
     11     <button onClick={() => setRejectReason('Dokumen tidak jelas')}>
     12       Dokumen tidak jelas
     13     </button>
     14     <button onClick={() => setRejectReason('Data tidak sesuai')}>
     15       Data tidak sesuai
     16     </button>
     17   </div>
     18 </div>

    ---

    6. PAGINATION TIDAK RESET SAAT FILTER BERUBAH 🟡
    Lokasi: Filter dan pagination

    Masalah:

     1 // Filter onChange
     2 onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
     3 
     4 // Pagination state
     5 const [page, setPage] = useState(1)
     6 
     7 // Tidak ada useEffect untuk reset page saat filter berubah

    Logika yang Salah:
     - User di page 5 dari filtered results
     - User ganti filter → results berkurang jadi 3 pages
     - Pagination masih di page 5 → HALAMAN KOSONG!

    Dampak UX:
     - User bingung kenapa table kosong
     - User harus manual klik back ke page 1
     - Poor UX

    Seharusnya:

     1 useEffect(() => {
     2   setPage(1) // Reset to page 1 saat filter berubah
     3 }, [filterStatus, filterVehicle, search])

    ---

    7. DETAIL MODAL - TIDAK ADA QUICK ACTIONS 🟡
    Lokasi: Detail modal

    Masalah:
     - Modal detail menampilkan semua info courier
     - TIDAK ADA action buttons di modal
     - User harus:
       1. Close modal
       2. Find courier di table
       3. Click approve/reject

    Logika yang Salah:
     - Detail modal seharusnya jadi tempat untuk take action
     - User lihat detail → putuskan → action, semua di satu tempat
     - Sekarang: lihat detail → close → cari → action (4 steps!)

    Dampak UX:
     - Extra steps yang tidak perlu
     - User harus scroll dan cari courier lagi
     - Inefficient workflow

    Seharusnya:

      1 // Di detail modal header, setelah status badge
      2 <div className="flex items-center gap-2">
      3   {!courier.isVerified && courier.user.status === 'ACTIVE' && (
      4     <>
      5       <button onClick={handleApprove} className="btn-success">
      6         Approve
      7       </button>
      8       <button onClick={() => setShowRejectModal(true)} className="btn-danger">
      9         Reject
     10       </button>
     11     </>
     12   )}
     13   {courier.isVerified && (
     14     <button onClick={handleSuspend} className="btn-warning">
     15       Suspend
     16     </button>
     17   )}
     18 </div>

    ---

    8. SEARCH TIDAK DEBOUNCED 🟡
    Lokasi: Search input

    Masalah:

     1 <input
     2   type="text"
     3   value={search}
     4   onChange={(e) => setSearch(e.target.value)} // ← Langsung update!
     5 />

    Logika yang Salah:
     - Setiap keystroke → update search state → re-filter semua couriers
     - Dengan 100+ couriers → performance issue
     - Tidak ada debounce delay

    Dampak UX:
     - Typing terasa laggy
     - Table re-render setiap karakter
     - Poor performance dengan banyak data

    Seharusnya:

      1 import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'
      2 
      3 const { searchTerm, debouncedValue } = useDebouncedSearch('', 300)
      4 
      5 <input
      6   type="text"
      7   value={searchTerm}
      8   onChange={(e) => setSearchTerm(e.target.value)}
      9 />
     10 
     11 // Filter menggunakan debouncedValue
     12 const matchesSearch = debouncedValue === '' || ...

    ---

    9. CONFIRM MODAL - TIDAK ADA LOADING STATE 🟡
    Lokasi: Confirm modal onConfirm

    Masalah:

     1 const handleApprove = async (courierId: number) => {
     2   setConfirmModalConfig({
     3     onConfirm: async () => {
     4       const res = await fetch(...)
     5       // Tidak ada loading state!
     6     }
     7   })
     8 }

    Logika yang Salah:
     - User klik "Konfirmasi"
     - Button tidak berubah, tidak ada loading indicator
     - User bisa klik berkali-kali → multiple API calls
     - Tidak ada feedback bahwa request sedang diproses

    Dampak UX:
     - User tidak tahu apakah request sedang diproses
     - User klik berkali-kali → race conditions
     - Poor feedback

    Seharusnya:

      1 const [confirming, setConfirming] = useState(false)
      2 
      3 onConfirm: async () => {
      4   setConfirming(true)
      5   try {
      6     await fetch(...)
      7   } finally {
      8     setConfirming(false)
      9     setShowConfirmModal(false)
     10   }
     11 }
     12 
     13 <button disabled={confirming} className="...">
     14   {confirming ? 'Memproses...' : 'Konfirmasi'}
     15 </button>

    ---

    10. TIDAK ADA SORTING 🟡
    Lokasi: Table headers

    Masalah:
     - Headers tidak clickable untuk sorting
     - User tidak bisa sort by:
       - Name (A-Z)
       - Join date (newest/oldest)
       - Total deliveries (most active)
       - Rating (highest/lowest)

    Logika yang Salah:
     - Table data diurutkan berdasarkan createdAt default
     - User tidak bisa find top performers
     - User tidak bisa find newest couriers
     - Poor data exploration

    Dampak UX:
     - User harus manual scan semua couriers untuk find tertentu
     - Cannot quickly identify best/worst performers
     - Limited data analysis capability

    Seharusnya:

      1 const [sortBy, setSortBy] = useState('createdAt')
      2 const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
      3 
      4 const handleSort = (field: string) => {
      5   if (sortBy === field) {
      6     setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
      7   } else {
      8     setSortBy(field)
      9     setSortDirection('asc')
     10   }
     11 }
     12 
     13 // Di headers
     14 <th onClick={() => handleSort('name')} className="cursor-pointer">
     15   Name {sortBy === 'name' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
     16 </th>

    ---

    📊 SUMMARY


    ┌────┬────────────────────────────────────────┬─────────────┬─────────────────────────────────┐
    │ No │ Issue                                  │ Severity    │ Impact                          │
    ├────┼────────────────────────────────────────┼─────────────┼─────────────────────────────────┤
    │ 1  │ Row click vs checkbox conflict         │ 🔴 Critical │ Bulk action unusable            │
    │ 2  │ No actions for rejected/suspended      │ 🔴 Critical │ Cannot manage courier lifecycle │
    │ 3  │ No bulk approve validation             │ 🟡 High     │ Data corruption risk            │
    │ 4  │ Clickable stats cards (non-functional) │ 🟡 Medium   │ Confusing UX                    │
    │ 5  │ Reject reason optional (unclear)       │ 🟡 Medium   │ Poor audit trail                │
    │ 6  │ Pagination not reset on filter         │ 🟡 Medium   │ Empty page shown                │
    │ 7  │ No quick actions in detail modal       │ 🟡 Medium   │ Inefficient workflow            │
    │ 8  │ Search not debounced                   │ 🟡 Medium   │ Performance issue               │
    │ 9  │ No loading state in confirm            │ 🟡 Medium   │ Multiple submissions            │
    │ 10 │ No sorting                             │ 🟡 Medium   │ Limited data exploration        │
    └────┴────────────────────────────────────────┴─────────────┴─────────────────────────────────┘

    ---

    Rekomendasi Priority:
     1. Segera: Fix checkbox conflict (#1)
     2. High: Add actions for all statuses (#2)
     3. High: Add pagination reset (#6)
     4. Medium: Add loading states (#9)
     5. Medium: Add sorting (#10)