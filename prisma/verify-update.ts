/**
 * Script untuk memverifikasi update blog posts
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
      content: true,
      seoTitle: true
    },
    orderBy: { id: 'asc' }
  })

  console.log('=== Verifikasi Update Blog Posts ID 11-20 ===\n')
  posts.forEach(post => {
    console.log(`ID: ${post.id}`)
    console.log(`Title: ${post.title}`)
    console.log(`Content length: ${post.content.length} characters`)
    console.log(`SEO Title: ${post.seoTitle}`)
    console.log('---')
  })
  
  console.log('\n✅ Verifikasi selesai!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
