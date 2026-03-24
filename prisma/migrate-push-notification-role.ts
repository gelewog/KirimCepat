import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🚀 Starting push_notifications role migration...')

  // Get all push notifications that don't have a role yet
  const notificationsWithoutRole = await prisma.pushNotification.findMany({
    where: {
      role: null
    },
    include: {
      user: {
        select: {
          role: true
        }
      }
    }
  })

  console.log(`Found ${notificationsWithoutRole.length} notifications without role`)

  // Update each notification with the appropriate role based on user role
  let adminCount = 0
  let courierCount = 0
  let businessCount = 0

  for (const notification of notificationsWithoutRole) {
    const userRole = notification.user?.role
    
    let targetRole: string | null = null
    
    if (userRole === 'ADMIN' || userRole === 'SUPER_ADMIN') {
      targetRole = 'ADMIN'
      adminCount++
    } else if (userRole === 'COURIER') {
      targetRole = 'COURIER'
      courierCount++
    } else if (userRole === 'BUSINESS') {
      targetRole = 'BUSINESS'
      businessCount++
    }

    if (targetRole) {
      await prisma.pushNotification.update({
        where: { id: notification.id },
        data: { role: targetRole }
      })
    }
  }

  console.log(`✅ Migration complete!`)
  console.log(`   - Admin notifications: ${adminCount}`)
  console.log(`   - Courier notifications: ${courierCount}`)
  console.log(`   - Business notifications: ${businessCount}`)
  console.log(`   - Total updated: ${adminCount + courierCount + businessCount}`)
}

main()
  .catch((e) => {
    console.error('Migration failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
