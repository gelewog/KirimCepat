import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding chat system data...')

  // Get existing couriers
  const couriers = await prisma.courier.findMany({
    take: 10,
    include: { user: true }
  })

  console.log(`Found ${couriers.length} couriers`)

  // Get admin users
  const admins = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } }
  })

  console.log(`Found ${admins.length} admins`)

  // Get customers
  const customers = await prisma.customer.findMany({
    take: 10
  })

  console.log(`Found ${customers.length} customers`)

  let conversationsCreated = 0
  let messagesCreated = 0

  // Create conversations for each courier
  for (const courier of couriers) {
    // Create conversation with admin
    if (admins.length > 0) {
      // Check if conversation already exists
      const existingAdminConv = await prisma.conversation.findFirst({
        where: {
          courierId: courier.id,
          participantId: admins[0].id,
          participantType: 'ADMIN'
        }
      })

      if (!existingAdminConv) {
        const adminConv = await prisma.conversation.create({
          data: {
            courierId: courier.id,
            participantId: admins[0].id,
            participantType: 'ADMIN',
            lastMessage: 'Selamat datang di sistem chat Kirim Cepat! Jika ada pertanyaan, silakan hubungi kami.',
            lastMessageAt: new Date(),
            unreadCount: 1
          }
        })

        // Create initial messages from admin
        await prisma.message.createMany({
          data: [
            {
              conversationId: adminConv.id,
              senderId: admins[0].id,
              senderType: 'ADMIN',
              content: `Halo ${courier.user.name}! Selamat datang di sistem chat Kirim Cepat.`,
              isRead: true,
              createdAt: new Date(Date.now() - 3600000) // 1 hour ago
            },
            {
              conversationId: adminConv.id,
              senderId: admins[0].id,
              senderType: 'ADMIN',
              content: 'Jika ada pertanyaan tentang pengiriman atau masalah apapun, Anda dapat menghubungi kami melalui chat ini.',
              isRead: true,
              createdAt: new Date(Date.now() - 1800000) // 30 minutes ago
            },
            {
              conversationId: adminConv.id,
              senderId: admins[0].id,
              senderType: 'ADMIN',
              content: 'Selamat bekerja dan tetap semangat! 🚀',
              isRead: false,
              createdAt: new Date()
            }
          ]
        })

        conversationsCreated++
        messagesCreated += 3
        console.log(`Created admin conversation for courier ${courier.id}`)
      }
    }

    // Create conversation with customer (for some couriers)
    if (customers.length > 0 && Math.random() > 0.5) {
      const randomCustomer = customers[Math.floor(Math.random() * customers.length)]
      
      const existingCustConv = await prisma.conversation.findFirst({
        where: {
          courierId: courier.id,
          participantId: randomCustomer.id,
          participantType: 'CUSTOMER'
        }
      })

      if (!existingCustConv) {
        const customerConv = await prisma.conversation.create({
          data: {
            courierId: courier.id,
            participantId: randomCustomer.id,
            participantType: 'CUSTOMER',
            lastMessage: 'Terima kasih atas pengirimannya!',
            lastMessageAt: new Date(Date.now() - 86400000), // 1 day ago
            unreadCount: 0
          }
        })

        // Create sample messages
        await prisma.message.createMany({
          data: [
            {
              conversationId: customerConv.id,
              senderId: courier.id,
              senderType: 'COURIER',
              content: `Halo ${randomCustomer.name}, saya akan mengantar paket Anda hari ini.`,
              isRead: true,
              createdAt: new Date(Date.now() - 172800000) // 2 days ago
            },
            {
              conversationId: customerConv.id,
              senderId: randomCustomer.id,
              senderType: 'CUSTOMER',
              content: 'Baik, terima kasih! Saya di rumah.',
              isRead: true,
              createdAt: new Date(Date.now() - 86400000) // 1 day ago
            }
          ]
        })

        conversationsCreated++
        messagesCreated += 2
        console.log(`Created customer conversation for courier ${courier.id}`)
      }
    }
  }

  console.log(`\n✅ Seeding completed!`)
  console.log(`- Created ${conversationsCreated} conversations`)
  console.log(`- Created ${messagesCreated} messages`)
}

main()
  .catch((e) => {
    console.error('Error seeding chat system:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
