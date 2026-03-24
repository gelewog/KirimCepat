import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function checkData() {
  console.log('🔍 Memeriksa data relations dan stats...\n')

  try {
    // Check customers with sent and received deliveries
    const customers = await prisma.customer.findMany({
      include: {
        sentDeliveries: true,
        receivedDeliveries: true,
      }
    })

    console.log('📊 Customer Relations:')
    console.log('   Total customers:', customers.length)
    
    const customerStats = customers.slice(0, 5).map(c => ({
      name: c.name,
      sentCount: c.sentDeliveries.length,
      receivedCount: c.receivedDeliveries.length
    }))
    console.log('   Sample:', JSON.stringify(customerStats))

    // Check couriers with licensePlate (vehicleNumber)
    const couriers = await prisma.courier.findMany({
      take: 5,
      select: {
        id: true,
        licensePlate: true,
        vehicleType: true,
        isVerified: true
      }
    })

    console.log('\n📊 Couriers (licensePlate/vehicleNumber):')
    console.log('   Total couriers:', await prisma.courier.count())
    console.log('   Sample:', JSON.stringify(couriers))

    // Check deliveries with distance and stats
    const deliveries = await prisma.delivery.findMany({
      take: 5,
      select: {
        trackingCode: true,
        distance: true,
        weight: true,
        status: true,
        senderId: true,
        receiverId: true,
        totalCost: true
      }
    })

    console.log('\n📊 Deliveries (distance/stats):')
    console.log('   Total deliveries:', await prisma.delivery.count())
    console.log('   Sample:', JSON.stringify(deliveries))

    // Check earnings
    const earnings = await prisma.earning.findMany()
    console.log('\n📊 Earnings:')
    console.log('   Total earnings records:', earnings.length)
    console.log('   Total amount:', earnings.reduce((sum, e) => sum + e.amount, 0))

    // Check ratings
    const ratings = await prisma.courierRating.findMany()
    console.log('\n📊 Ratings:')
    console.log('   Total ratings:', ratings.length)
    if (ratings.length > 0) {
      const avg = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
      console.log('   Average rating:', avg.toFixed(2))
    }

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkData()
