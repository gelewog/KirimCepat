import { prisma } from '@/lib/prisma'

async function checkProfileStorage() {
  // Check all profile-related SystemConfig keys
  const allConfig = await prisma.systemConfig.findMany({
    where: {
      OR: [
        { key: { startsWith: 'courier_photo' } },
        { key: { startsWith: 'courier_cover' } },
        { key: { startsWith: 'admin_photo' } },
        { key: { startsWith: 'admin_cover' } },
        { key: { contains: 'profile' } }
      ]
    }
  })

  console.log('=== Profile-Related SystemConfig ===')
  console.log('Total:', allConfig.length)
  
  // Group by category
  const grouped: Record<string, string[]> = {}
  allConfig.forEach(c => {
    const category = c.category || 'other'
    if (!grouped[category]) grouped[category] = []
    grouped[category].push(c.key)
  })
  
  Object.keys(grouped).forEach(cat => {
    console.log('\n' + cat + ':')
    grouped[cat].forEach(k => console.log('  -', k))
  })

  // Also check User table for profile fields
  const usersWithRole = await prisma.user.groupBy({
    by: ['role'],
    _count: true
  })
  
  console.log('\n=== User Roles ===')
  usersWithRole.forEach(u => {
    console.log(`${u.role}: ${u._count}`)
  })

  await prisma.$disconnect()
}

checkProfileStorage()
