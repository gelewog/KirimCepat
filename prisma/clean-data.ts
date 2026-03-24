/**
 * Script untuk menghapus semua data di database kecuali tabel users
 * 
 * Cara menjalankan:
 * npx ts-node prisma/clean-data.ts
 * 
 * Atau dengan npx:
 * npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/clean-data.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanDatabase() {
  console.log('🚀 Memulai penghapusan data database...\n');

  try {
    // Hapus semua data dari tabel-tabel (kecuali users)
    // Urutan penting karena ada relasi foreign key
    
    console.log('🗑️ Menghapus data dari tabel-tabel...');

    // 1. Hapus data yang bergantung pada tabel lain dulu
    await prisma.deliveryIssue.deleteMany();
    console.log('   ✓ delivery_issues dihapus');

    await prisma.pushNotification.deleteMany();
    console.log('   ✓ push_notifications dihapus');

    await prisma.courierRating.deleteMany();
    console.log('   ✓ courier_ratings dihapus');

    await prisma.courierAchievement.deleteMany();
    console.log('   ✓ courier_achievements dihapus');

    await prisma.earning.deleteMany();
    console.log('   ✓ earnings dihapus');

    await prisma.courierLocation.deleteMany();
    console.log('   ✓ courier_locations dihapus');

    await prisma.proofOfDelivery.deleteMany();
    console.log('   ✓ proof_of_delivery dihapus');

    await prisma.deliveryLog.deleteMany();
    console.log('   ✓ delivery_logs dihapus');

    await prisma.delivery.deleteMany();
    console.log('   ✓ deliveries dihapus');

    // 2. Hapus tabel utama
    await prisma.courier.deleteMany();
    console.log('   ✓ couriers dihapus');

    await prisma.customer.deleteMany();
    console.log('   ✓ customers dihapus');

    await prisma.itemType.deleteMany();
    console.log('   ✓ item_types dihapus');

    await prisma.systemConfig.deleteMany();
    console.log('   ✓ system_configs dihapus');

    await prisma.auditLog.deleteMany();
    console.log('   ✓ audit_logs dihapus');

    await prisma.passwordReset.deleteMany();
    console.log('   ✓ password_resets dihapus');

    // 3. Sekarang hapus couriers (karena bergantung pada users)
    // Kita sudah menghapus couriers di atas, sekarang hanya tersisa users
    
    console.log('\n✅ Semua data berhasil dihapus!');
    console.log('📊 Tabel users tetap dipertahankan.\n');

    // Tampilkan jumlah user yang tersisa
    const userCount = await prisma.user.count();
    console.log(`📝 Jumlah user di database: ${userCount}`);

  } catch (error) {
    console.error('\n❌ Error saat menghapus data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Jalankan fungsi
cleanDatabase()
  .then(() => {
    console.log('\n👋 Selesai.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Terjadi kesalahan:', error);
    process.exit(1);
  });
