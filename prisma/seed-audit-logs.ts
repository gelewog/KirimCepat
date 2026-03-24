import { prisma } from '@/lib/prisma'

// Data aktivitas realistis untuk admin
const auditLogData = [
  // Aktivitas Login
  {
    action: 'LOGIN',
    entity: 'Session',
    details: 'Login ke sistem',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'LOGIN',
    entity: 'Session',
    details: 'Login dari perangkat baru',
    ipAddress: '114.124.678.90',
    device: 'Mobile',
    location: 'Bandung, Indonesia'
  },
  // Aktivitas Pengiriman
  {
    action: 'CREATE',
    entity: 'Delivery',
    details: 'Membuat pengiriman baru dengan resi KC-2026-001234',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'UPDATE',
    entity: 'Delivery',
    details: 'Mengubah status pengiriman menjadi SEDANG DIKIRIM',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'UPDATE',
    entity: 'Delivery',
    details: 'Mengupdate nomor resi pengiriman',
    ipAddress: '114.124.678.90',
    device: 'Mobile',
    location: 'Bandung, Indonesia'
  },
  {
    action: 'DELETE',
    entity: 'Delivery',
    details: 'Membatalkan pengiriman',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  // Aktivitas Kurir
  {
    action: 'CREATE',
    entity: 'Courier',
    details: 'Menambahkan kurir baru: Ahmad Fauzi',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'UPDATE',
    entity: 'Courier',
    details: 'Mengupdate status verifikasi kurir',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'VERIFY',
    entity: 'Courier',
    details: 'Menyetujui dokumen kurir',
    ipAddress: '114.124.678.90',
    device: 'Mobile',
    location: 'Bandung, Indonesia'
  },
  // Aktivitas Pelanggan
  {
    action: 'CREATE',
    entity: 'Customer',
    details: 'Menambahkan pelanggan baru: PT Maju Jaya',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'UPDATE',
    entity: 'Customer',
    details: 'Mengupdate data pelanggan',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  // Aktivitas Backup
  {
    action: 'BACKUP',
    entity: 'System',
    details: 'Melakukan backup database penuh',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'RESTORE',
    entity: 'System',
    details: 'Merestore data dari backup',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  // Aktivitas Laporan
  {
    action: 'EXPORT',
    entity: 'Report',
    details: 'Mengunduh laporan pengiriman bulan Januari 2026',
    ipAddress: '114.124.678.90',
    device: 'Mobile',
    location: 'Bandung, Indonesia'
  },
  {
    action: 'GENERATE',
    entity: 'Report',
    details: 'Membuat laporan kinerja kurir',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  // Aktivitas Konfigurasi
  {
    action: 'UPDATE',
    entity: 'Config',
    details: 'Mengubah biaya dasar pengiriman',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'UPDATE',
    entity: 'Config',
    details: 'Mengupdate pengaturan notifikasi',
    ipAddress: '114.124.678.90',
    device: 'Mobile',
    location: 'Bandung, Indonesia'
  },
  // Aktivitas Rating
  {
    action: 'REVIEW',
    entity: 'Rating',
    details: 'Meninjau rating dari pelanggan',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  // Aktivitas Masalah
  {
    action: 'CREATE',
    entity: 'Issue',
    details: 'Melaporkan masalah pengiriman tertunda',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'RESOLVE',
    entity: 'Issue',
    details: 'Menyelesaikan laporan masalah',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  // Aktivitas Profil Admin
  {
    action: 'UPDATE',
    entity: 'Profile',
    details: 'Mengupdate foto profil',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: 'UPDATE',
    entity: 'Profile',
    details: 'Mengubah preferensi notifikasi',
    ipAddress: '114.124.678.90',
    device: 'Mobile',
    location: 'Bandung, Indonesia'
  },
  // Aktivitas Keamanan
  {
    action: 'PASSWORD_CHANGE',
    entity: 'Security',
    details: 'Mengubah password akun',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  {
    action: '2FA_ENABLE',
    entity: 'Security',
    details: 'Mengaktifkan Two-Factor Authentication',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  },
  // Aktivitas Logout
  {
    action: 'LOGOUT',
    entity: 'Session',
    details: 'Logout dari sistem',
    ipAddress: '182.253.123.45',
    device: 'Desktop',
    location: 'Jakarta Selatan, Indonesia'
  }
]

async function seedAuditLogs() {
  console.log('=== Seeding Audit Logs ===\n')

  // Dapatkan semua admin
  const admins = await prisma.user.findMany({
    where: {
      role: {
        in: ['ADMIN', 'SUPER_ADMIN']
      }
    },
    select: { id: true, name: true }
  })

  if (admins.length === 0) {
    console.log('❌ Tidak ada admin user ditemukan. Silakan seeding user terlebih dahulu.')
    await prisma.$disconnect()
    process.exit(1)
  }

  console.log(`Found ${admins.length} admin(s).`)

  // Hitung audit logs yang sudah ada
  const existingCount = await prisma.auditLog.count()
  console.log(`Existing audit logs: ${existingCount}`)

  // Jika sudah ada data, hapus dulu
  if (existingCount > 0) {
    await prisma.auditLog.deleteMany()
    console.log('✅ Deleted existing audit logs')
  }

  // Buat audit logs untuk setiap admin
  let createdCount = 0
  const now = new Date()

  for (let i = 0; i < auditLogData.length; i++) {
    const log = auditLogData[i]
    // Pilih admin secara rotasi
    const adminIndex = i % admins.length
    const admin = admins[adminIndex]

    // Hitung mundur tanggal untuk membuat histori yang realistis
    const daysAgo = Math.floor(i / 3) // Setiap 3 activity = 1 hari
    const hoursAgo = (i % 3) * 4 + Math.floor(Math.random() * 4) // 0-11 jam
    const createdAt = new Date(now)
    createdAt.setDate(createdAt.getDate() - daysAgo)
    createdAt.setHours(createdAt.getHours() - hoursAgo)

    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: log.action,
        entity: log.entity,
        entityId: i + 1,
        details: log.details,
        ipAddress: log.ipAddress,
        device: log.device,
        location: log.location,
        createdAt: createdAt
      }
    })
    createdCount++
    
    // Tampilkan progress
    if ((i + 1) % 5 === 0 || i === auditLogData.length - 1) {
      console.log(`   Created ${i + 1}/${auditLogData.length} audit logs...`)
    }
  }

  console.log(`\n✅ Created ${createdCount} audit logs`)

  // Tampilkan ringkasan
  const totalLogs = await prisma.auditLog.count()
  console.log('\n=== Summary ===')
  console.log(`Total Audit Logs: ${totalLogs}`)

  // Tampilkan beberapa log terbaru
  const recentLogs = await prisma.auditLog.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: { name: true }
      }
    }
  })

  console.log('\n=== Recent Logs ===')
  recentLogs.forEach(log => {
    console.log(`[${log.createdAt.toISOString()}] ${log.user.name}: ${log.action} - ${log.entity}`)
  })

  await prisma.$disconnect()
  console.log('\n✅ Seeding complete!')
}

seedAuditLogs()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
