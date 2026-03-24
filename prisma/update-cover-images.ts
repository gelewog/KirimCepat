/**
 * Script untuk menambahkan cover_image ke blog posts ID 11-20
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Cover images menggunakan URL placeholder yang relevan dengan topik
const coverImages = {
  11: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&h=400&fit=crop', // Same day delivery - kurir
  12: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&h=400&fit=crop', // Internasional - globe
  13: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&h=400&fit=crop', // Darat laut udara - truck/plane
  14: 'https://images.unsplash.com/photo-1553413077-190dd305871c?w=800&h=400&fit=crop', // Pickup - kurir motor
  15: 'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=800&h=400&fit=crop', // Paket besar - kotak
  16: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&h=400&fit=crop', // Motor vs Mobil
  17: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop', // COD - uang/tunai
  18: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop', // Fragil - kaca
  19: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&h=400&fit=crop', // Ekspedisi vs kurir
  20: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=800&h=400&fit=crop', // Berjenjang
}

async function main() {
  console.log('🚀 Starting cover_image update for blog posts ID 11-20...')
  
  for (const [id, coverImage] of Object.entries(coverImages)) {
    try {
      const updatedPost = await prisma.blogPost.update({
        where: { id: parseInt(id) },
        data: { 
          coverImage: coverImage
        }
      })
      console.log(`✅ Updated cover_image for ID ${id}: ${coverImage}`)
    } catch (error) {
      console.error(`❌ Failed to update cover_image for ID ${id}:`, error)
    }
  }
  
  console.log('✅ All cover_images updated successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during update:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
