import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'superadmin@kirimcepat.com' }
  })
  
  if (user) {
    console.log('User ditemukan:')
    console.log('- Email:', user.email)
    console.log('- Name:', user.name)
    console.log('- Role:', user.role)
    console.log('- Status:', user.status)
    
    // Verifikasi password
    const isValid = await bcrypt.compare('admin123', user.password)
    console.log('- Password cocok:', isValid ? '✅ Ya' : '❌ Tidak')
  } else {
    console.log('User tidak ditemukan!')
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())
