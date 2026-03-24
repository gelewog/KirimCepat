import { prisma } from '@/lib/prisma'

async function seedProfiles() {
  console.log('=== Seeding Profile Tables ===\n')

  // 1. Create profiles for all couriers
  const couriers = await prisma.courier.findMany({
    select: { id: true }
  })

  console.log(`Found ${couriers.length} couriers.`)

  let courierProfilesCreated = 0
  for (const courier of couriers) {
    const existingProfile = await prisma.courierProfile.findUnique({
      where: { courierId: courier.id }
    })

    if (!existingProfile) {
      await prisma.courierProfile.create({
        data: {
          courierId: courier.id
        }
      })
      courierProfilesCreated++
    }
  }
  console.log(`✅ Created ${courierProfilesCreated} courier profiles`)

  // 2. Create profiles for all admins (ADMIN and SUPER_ADMIN)
  const admins = await prisma.user.findMany({
    where: {
      role: {
        in: ['ADMIN', 'SUPER_ADMIN']
      }
    },
    select: { id: true, name: true, role: true }
  })

  console.log(`\nFound ${admins.length} admins.`)

  let adminProfilesCreated = 0
  for (const admin of admins) {
    const existingProfile = await prisma.adminProfile.findUnique({
      where: { userId: admin.id }
    })

    if (!existingProfile) {
      await prisma.adminProfile.create({
        data: {
          userId: admin.id,
          department: admin.role === 'SUPER_ADMIN' ? 'IT' : 'Operations',
          position: admin.role === 'SUPER_ADMIN' ? 'Super Administrator' : 'Administrator'
        }
      })
      adminProfilesCreated++
      console.log(`   - Created profile for: ${admin.name} (${admin.role})`)
    }
  }
  console.log(`✅ Created ${adminProfilesCreated} admin profiles`)

  // Summary
  const totalCourierProfiles = await prisma.courierProfile.count()
  const totalAdminProfiles = await prisma.adminProfile.count()

  console.log('\n=== Summary ===')
  console.log(`Total Courier Profiles: ${totalCourierProfiles}`)
  console.log(`Total Admin Profiles: ${totalAdminProfiles}`)

  await prisma.$disconnect()
  console.log('\n✅ Seeding complete!')
}

seedProfiles()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
