import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Issue types
const ISSUE_TYPES = [
  'ADDRESS_WRONG',
  'RECIPIENT_NOT_FOUND',
  'RECIPIENT_REFUSED',
  'DAMAGED',
  'LOST',
  'WEATHER',
  'TRAFFIC',
  'VEHICLE_BREAKDOWN',
  'OTHER'
];

// Sample descriptions for each issue type
const ISSUE_DESCRIPTIONS: Record<string, string[]> = {
  ADDRESS_WRONG: [
    'Alamat penerima tidak jelas, tidak ada nomor rumah',
    'Nama jalan salah, harusnya di blok lain',
    'Alamat tidak lengkap,缺少 nomor RT/RW',
    'Penerima pindah alamat baru',
  ],
  RECIPIENT_NOT_FOUND: [
    'Penerima tidak di rumah saat diantar',
    'Penerima sedang keluar kota',
    'Tidak ada yang menerima paket',
    'Penerima sedang bekerja, tidak ada di rumah',
  ],
  RECIPIENT_REFUSED: [
    'Penerima menolak menerima paket',
    'Penerima mengatakan tidak memesan',
    'Paket tidak sesuai pesanan',
    'Penerima emosi dengan pengirim',
  ],
  DAMAGED: [
    'Paket rusak saat pengiriman',
    'Box sudah penyok saat diterima',
    'Isi paket rusak karena包装 tidak kuat',
    'Barang pecah di tengah jalan',
  ],
  LOST: [
    'Paket hilang saat pengiriman',
    'Tidak ditemukan di gudang',
    'Sudah scan tapi tidak ada barangnya',
    'Tidak tahu di mana paket',
  ],
  WEATHER: [
    'Hujan deras, tidak bisa mengantar',
    'Banjir, jalan tidak bisa dilalui',
    'Angin kencang, berbahaya',
    'Cuaca buruk, pengiriman ditunda',
  ],
  TRAFFIC: [
    'Macet parah, tidak sampai hari ini',
    'Jalan ditutup untuk perbaikan',
    'Demo besar-besaran, area封锁',
    'Jalan alternate rusak',
  ],
  VEHICLE_BREAKDOWN: [
    'Motor rusak di tengah jalan',
    'Ban pecah, perlu perbaikan',
    'Mesin mogok, perlu towing',
    'Accu habis, tidak bisa starter',
  ],
  OTHER: [
    'Paket tertukar dengan pengiriman lain',
    'Customer service instruksikan hold',
    'Perlu konfirmasi pengirim dulu',
    'Ada kendala teknis sistem',
  ]
};

const RESOLUTIONS = [
  'Masalah sudah diselesaikan, pelanggan terima',
  'Paket akan dikirim ulang besok',
  'Uang dikembalikan ke pengirim',
  'Komunikasi dengan pihak terkait',
  'Sedang dalam proses penanganan',
];

async function main() {
  console.log('🚀 Memulai seeding delivery issues...\n');

  // Get all deliveries
  const deliveries = await prisma.delivery.findMany({
    take: 30, // Create issues for first 30 deliveries
    select: { id: true }
  });

  // Get all courier users for reporter
  const courierUsers = await prisma.user.findMany({
    where: { role: 'COURIER' },
    take: 10,
    select: { id: true }
  });

  // Get admin users for resolver
  const adminUsers = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } },
    take: 5,
    select: { id: true }
  });

  if (deliveries.length === 0) {
    console.log('❌ Tidak ada delivery ditemukan. Jalankan seed-all.ts terlebih dahulu!');
    return;
  }

  if (courierUsers.length === 0) {
    console.log('❌ Tidak ada courier user ditemukan!');
    return;
  }

  console.log(`📋 Total deliveries: ${deliveries.length}`);
  console.log(`📋 Total courier users: ${courierUsers.length}`);
  console.log(`📋 Total admin users: ${adminUsers.length}\n`);

  let created = 0;
  
  // Create issues for some deliveries
  for (const delivery of deliveries) {
    // Randomly decide whether to create an issue (60% chance)
    if (Math.random() > 0.6) continue;

    const issueType = ISSUE_TYPES[Math.floor(Math.random() * ISSUE_TYPES.length)];
    const descriptions = ISSUE_DESCRIPTIONS[issueType];
    const description = descriptions[Math.floor(Math.random() * descriptions.length)];
    
    // Random status
    const statusRand = Math.random();
    let status: string;
    let resolvedBy: number | null = null;
    let resolvedAt: Date | null = null;
    let resolution: string | null = null;

    if (statusRand < 0.4) {
      status = 'OPEN';
    } else if (statusRand < 0.6) {
      status = 'IN_PROGRESS';
    } else if (statusRand < 0.8) {
      status = 'RESOLVED';
      // If resolved, pick an admin as resolver
      if (adminUsers.length > 0) {
        resolvedBy = adminUsers[Math.floor(Math.random() * adminUsers.length)].id;
        resolvedAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000); // 0-7 days ago
        resolution = RESOLUTIONS[Math.floor(Math.random() * RESOLUTIONS.length)];
      }
    } else {
      status = 'REJECTED';
      if (adminUsers.length > 0) {
        resolvedBy = adminUsers[Math.floor(Math.random() * adminUsers.length)].id;
        resolvedAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
        resolution = 'Issue ditolak karena tidak valid';
      }
    }

    // Pick a random courier as reporter
    const reporterId = courierUsers[Math.floor(Math.random() * courierUsers.length)].id;

    // Random date within last 30 days
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);

    await prisma.deliveryIssue.create({
      data: {
        deliveryId: delivery.id,
        reporterId,
        issueType,
        description,
        evidenceUrl: Math.random() > 0.7 ? `https://example.com/evidence/${Date.now()}.jpg` : null,
        status,
        resolvedBy,
        resolvedAt,
        resolution,
        createdAt,
        updatedAt: createdAt
      }
    });

    created++;
  }

  console.log(`✅ Berhasil membuat ${created} delivery issues!`);

  // Show sample data
  const sampleIssues = await prisma.deliveryIssue.findMany({
    take: 5,
    select: {
      id: true,
      issueType: true,
      status: true,
      description: true,
      delivery: {
        select: {
          trackingCode: true
        }
      }
    }
  });

  console.log('\n📊 Sample data (5 pertama):');
  for (const issue of sampleIssues) {
    console.log(`   - Issue #${issue.id}`);
    console.log(`     📦 Delivery: ${issue.delivery?.trackingCode}`);
    console.log(`     ⚠️ Type: ${issue.issueType}`);
    console.log(`     📊 Status: ${issue.status}`);
  }

  // Show status summary
  const statusSummary = await prisma.deliveryIssue.groupBy({
    by: ['status'],
    _count: true
  });

  console.log('\n📈 Ringkasan Status:');
  for (const summary of statusSummary) {
    console.log(`   - ${summary.status}: ${summary._count}`);
  }

  console.log('\n👋 Selesai.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
