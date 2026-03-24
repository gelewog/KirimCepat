/**
 * Script untuk melihat blog posts dengan ID 11-20
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const posts = await prisma.blogPost.findMany({
    where: { 
      id: { gte: 11, lte: 20 } 
    },
    select: { 
      id: true, 
      title: true, 
      slug: true 
    },
    orderBy: { id: 'asc' }
  })

  console.log('=== Blog Posts ID 11-20 ===')
  posts.forEach(post => {
    console.log(`ID: ${post.id} | ${post.title}`)
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
