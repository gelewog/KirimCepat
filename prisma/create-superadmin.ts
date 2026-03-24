/**
 * Script untuk membuat user SUPER_ADMIN
 * 
 * Cara menjalankan:
 * npx tsx prisma/create-superadmin.ts
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🔧 Membuat user SUPER_ADMIN...')

  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  // Cek apakah user superadmin sudah ada
  const existingUser = await prisma.user.findUnique({
    where: { email: 'superadmin@kirimcepat.com' }
  })

  if (existingUser) {
    console.log('⚠️ User superadmin@kirimcepat.com sudah ada!')
    
    // Selalu update password untuk memastikan cocok dengan admin123
    const updatedUser = await prisma.user.update({
      where: { email: 'superadmin@kirimcepat.com' },
      data: { 
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        status: 'ACTIVE'
      }
    })
    console.log('✅ Password diupdate ke admin123 untuk:', updatedUser.email)
  } else {
    // Buat user baru
    const superAdminUser = await prisma.user.create({
      data: {
        name: 'Super Administrator',
        email: 'superadmin@kirimcepat.com',
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
      },
    })

    console.log('✅ User SUPER_ADMIN dibuat:', superAdminUser.email)
    console.log('   Password: admin123')
  }

  // Verifikasi user dibuat
  const user = await prisma.user.findUnique({
    where: { email: 'superadmin@kirimcepat.com' },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true
    }
  })

  console.log('\n📋 Data user di database:')
  console.log(user)
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
