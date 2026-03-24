/**
 * Script verifikasi cover_image
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const posts = await prisma.blogPost.findMany({
    where: { id: { gte: 11, lte: 20 } },
    select: { id: true, title: true, coverImage: true },
    orderBy: { id: 'asc' }
  })

  console.log('=== Verifikasi Cover Images ===\n')
  posts.forEach(post => {
    console.log(`ID: ${post.id} | ${post.title.substring(0, 35)}... | Image: ${post.coverImage ? '✓' : '✗'}`)
  })
  console.log('\n✅ Verifikasi selesai!')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
