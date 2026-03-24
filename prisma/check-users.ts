import { prisma } from '@/lib/prisma'

async function checkUsers() {
  // Check User table fields
  const users = await prisma.user.findMany({
    take: 5,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  })
  
  console.log('=== Sample Users ===')
  users.forEach(u => {
    console.log(`ID: ${u.id}, Name: ${u.name}, Email: ${u.email}, Role: ${u.role}`)
  })

  // Check Courier table fields
  const couriers = await prisma.courier.findMany({
    take: 5,
    select: {
      id: true,
      userId: true,
      phone: true,
      vehicleType: true,
      isVerified: true
    }
  })
  
  console.log('\n=== Sample Couriers ===')
  couriers.forEach(c => {
    console.log(`ID: ${c.id}, UserID: ${c.userId}, Phone: ${c.phone}, Vehicle: ${c.vehicleType}, Verified: ${c.isVerified}`)
  })

  await prisma.$disconnect()
}

checkUsers()
