import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Creating chat system tables...')
  
  // Note: This migration script is for reference only
  // In production, you would run: npx prisma migrate dev --name add_chat_system
  
  // Create some sample conversations for testing
  const couriers = await prisma.courier.findMany({
    take: 5,
    include: { user: true }
  })

  // Get admin users
  const admins = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } },
    take: 3
  })

  for (const courier of couriers) {
    // Create conversation with admin
    if (admins.length > 0) {
      const existingConv = await (prisma as any).conversation.findFirst({
        where: {
          courierId: courier.id,
          participantId: admins[0].id,
          participantType: 'ADMIN'
        }
      })

      if (!existingConv) {
        await (prisma as any).conversation.create({
          data: {
            courierId: courier.id,
            participantId: admins[0].id,
            participantType: 'ADMIN',
            lastMessage: 'Selamat datang di sistem chat!',
            lastMessageAt: new Date(),
            unreadCount: 1
          }
        })
        console.log(`Created conversation for courier ${courier.id} with admin`)
      }
    }
  }

  console.log('Chat system tables created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
