/**
 * Script untuk mengupdate data delivery dengan field baru:
 * - senderId (relasi ke customer sebagai pengirim)
 * - receiverId (relasi ke customer sebagai penerima)
 * - totalCost (total biaya pengiriman)
 * 
 * Cara menjalankan:
 * npx tsx prisma/update-deliveries.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function updateDeliveries() {
  console.log('🚀 Memulai update data delivery...\n')

  try {
    // Ambil semua deliveries yang ada
    const deliveries = await prisma.delivery.findMany()
    console.log(`📋 Total deliveries: ${deliveries.length}`)

    // Ambil semua customers
    const customers = await prisma.customer.findMany()
    console.log(`👥 Total customers: ${customers.length}`)

    if (customers.length === 0) {
      console.log('❌ Tidak ada customer di database!')
      return
    }

    let updatedCount = 0

    // Update setiap delivery dengan senderId, receiverId, dan totalCost
    for (const delivery of deliveries) {
      // Pilih customer secara random untuk sender dan receiver
      const senderCustomer = customers[Math.floor(Math.random() * customers.length)]
      const receiverCustomer = customers[Math.floor(Math.random() * customers.length)]

      // Hitung totalCost berdasarkan distance dan base price
      const basePrice = 15000
      const distanceFee = (delivery.distance || 10) * 2000
      const weightFee = (delivery.weight || 1) * 500
      const totalCost = basePrice + distanceFee + weightFee

      await prisma.delivery.update({
        where: { id: delivery.id },
        data: {
          senderId: senderCustomer.id,
          receiverId: receiverCustomer.id,
          totalCost: totalCost,
        }
      })
      updatedCount++
    }

    console.log(`\n✅ Berhasil mengupdate ${updatedCount} deliveries!`)

    // Tampilkan sample data
    console.log('\n📊 Sample data (5 pertama):')
    const sampleDeliveries = await prisma.delivery.findMany({
      take: 5,
      include: {
        sender: { select: { name: true } },
        receiver: { select: { name: true } },
      }
    })

    for (const d of sampleDeliveries) {
      console.log(`   - ${d.trackingCode}: sender=${d.sender?.name}, receiver=${d.receiver?.name}, totalCost=Rp ${d.totalCost?.toLocaleString('id-ID')}`)
    }

    // Tampilkan statistik
    console.log('\n📈 Statistik:')
    const stats = await prisma.delivery.groupBy({
      by: ['status'],
      _count: { id: true },
      _sum: { totalCost: true },
    })

    for (const s of stats) {
      console.log(`   - ${s.status}: ${s._count.id} deliveries, total revenue: Rp ${(s._sum.totalCost || 0).toLocaleString('id-ID')}`)
    }

  } catch (error) {
    console.error('\n❌ Error saat mengupdate data:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

updateDeliveries()
  .then(() => {
    console.log('\n👋 Selesai.')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Terjadi kesalahan:', error)
    process.exit(1)
  })
