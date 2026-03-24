import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('📊 Menambahkan data pengiriman untuk laporan...')

  // Get courier ID
  const courier = await prisma.courier.findFirst({
    where: { isVerified: true }
  })

  if (!courier) {
    console.log('❌ Tidak ada kurir terverifikasi')
    return
  }

  const courierId = courier.id

  // Create more deliveries for today
  const todayDeliveries = [
    { trackingCode: 'KRM20260226001', senderName: 'Toko Elektronik Jaya', receiverName: 'Rina Susilowati', weight: 2.0, status: 'TERKIRIM', revenue: 25000 },
    { trackingCode: 'KRM20260226002', senderName: 'Fashion Boutique', receiverName: 'Dewi Lestari', weight: 1.5, status: 'TERKIRIM', revenue: 20000 },
    { trackingCode: 'KRM20260226003', senderName: 'Bakery Fresh', receiverName: 'Budi Prasetyo', weight: 0.8, status: 'TERKIRIM', revenue: 15000 },
    { trackingCode: 'KRM20260226004', senderName: 'Gadget Store', receiverName: 'Ahmad Fauzi', weight: 3.5, status: 'DALAM_PERJALANAN', revenue: 0 },
    { trackingCode: 'KRM20260226005', senderName: 'Clothing Mart', receiverName: 'Siti Rahayu', weight: 1.2, status: 'DITUGASKAN', revenue: 0 },
    { trackingCode: 'KRM20260226006', senderName: 'Fresh Market', receiverName: 'Hendra Gunawan', weight: 4.0, status: 'MENUNGGU', revenue: 0 },
    { trackingCode: 'KRM20260226007', senderName: 'Book Store', receiverName: 'Yanti Kartika', weight: 2.5, status: 'TERKIRIM', revenue: 22000 },
    { trackingCode: 'KRM20260226008', senderName: 'Computer Shop', receiverName: 'Rudi Hermawan', weight: 5.0, status: 'GAGAL', revenue: 0 },
    { trackingCode: 'KRM20260226009', senderName: 'Sport Equipment', receiverName: 'Diana Putri', weight: 1.8, status: 'TERKIRIM', revenue: 18000 },
    { trackingCode: 'KRM20260226010', senderName: 'Home Decor', receiverName: 'Herman Saputra', weight: 3.2, status: 'DALAM_PERJALANAN', revenue: 0 },
  ]

  const admin = await prisma.user.findFirst({
    where: { role: 'ADMIN' }
  })

  for (const d of todayDeliveries) {
    // Create delivery
    const delivery = await prisma.delivery.upsert({
      where: { trackingCode: d.trackingCode },
      update: {},
      create: {
        trackingCode: d.trackingCode,
        senderName: d.senderName,
        receiverName: d.receiverName,
        receiverPhone: '081200000000',
        destinationAddress: 'Jl. Sudirman No. 100, Jakarta',
        itemType: 'Paket',
        weight: d.weight,
        status: d.status,
        courierId: d.status !== 'MENUNGGU' ? courierId : null,
        estimatedDeliveryAt: new Date(),
        createdAt: new Date(),
      },
    })

    console.log(`✅ Created: ${delivery.trackingCode} - ${d.status}`)

    // Create earning for completed deliveries
    if (d.status === 'TERKIRIM' && d.revenue > 0) {
      await prisma.earning.upsert({
        where: { deliveryId: delivery.id },
        update: {},
        create: {
          courierId: courierId,
          deliveryId: delivery.id,
          amount: d.revenue,
          baseFee: 15000,
          distanceFee: d.revenue - 15000,
          bonus: 0,
          period: 'DAILY',
          createdAt: new Date(),
        },
      })

      // Create rating
      await prisma.courierRating.upsert({
        where: { deliveryId: delivery.id },
        update: {},
        create: {
          deliveryId: delivery.id,
          courierId: courierId,
          rating: 5,
          createdAt: new Date(),
        },
      })
    }

    // Create delivery logs
    if (admin) {
      await prisma.deliveryLog.upsert({
        where: { id: delivery.id },
        update: {},
        create: {
          deliveryId: delivery.id,
          status: d.status,
          note: `Status: ${d.status}`,
          createdBy: admin.id,
          createdAt: new Date(),
        },
      })
    }
  }

  console.log('✅ Data laporan berhasil ditambahkan!')
  console.log(`Total: ${todayDeliveries.length} pengiriman`)
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
