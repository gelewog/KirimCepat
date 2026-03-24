import { prisma } from '@/lib/prisma'

async function seedFullProfiles() {
  console.log('=== Seeding Full Profile Data ===\n')

  // 1. Update Admin Profiles with sample data
  const admins = await prisma.user.findMany({
    where: {
      role: { in: ['ADMIN', 'SUPER_ADMIN'] }
    },
    include: { adminProfile: true }
  })

  console.log(`Found ${admins.length} admins to update.`)

  for (const admin of admins) {
    if (admin.adminProfile) {
      await prisma.adminProfile.update({
        where: { id: admin.adminProfile.id },
        data: {
          phone: admin.role === 'SUPER_ADMIN' ? '081234567890' : '081234567891',
          address: admin.role === 'SUPER_ADMIN' 
            ? 'Jl. Sudirman No. 123, Jakarta Pusat' 
            : 'Jl. Thamrin No. 456, Jakarta Pusat',
          city: 'Jakarta',
          province: 'DKI Jakarta',
          postalCode: '10230',
          gender: admin.role === 'SUPER_ADMIN' ? 'LAKI_LAKI' : 'PEREMPUAN',
          dateOfBirth: admin.role === 'SUPER_ADMIN' 
            ? new Date('1990-05-15') 
            : new Date('1992-08-22'),
          department: admin.role === 'SUPER_ADMIN' ? 'IT' : 'Operations',
          position: admin.role === 'SUPER_ADMIN' ? 'Super Administrator' : 'Administrator',
          profilePhoto: 'https://api.dicebear.com/7.x/avataaars/png?seed=' + admin.name.replace(/ /g, ''),
          coverPhoto: null
        }
      })
      console.log(`✅ Updated profile for: ${admin.name} (${admin.role})`)
    }
  }

  // 2. Update Courier Profiles with sample data
  const couriers = await prisma.courier.findMany({
    include: { 
      user: true,
      profile: true 
    }
  })

  console.log(`\nFound ${couriers.length} couriers to update.`)

  const cities = ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Semarang', 'Makassar', 'Tangerang', 'Bekasi', 'Depok', 'Bogor']
  const provinces = ['DKI Jakarta', 'Jawa Barat', 'Jawa Timur', 'Sumatera Utara', 'Jawa Tengah', 'Sulawesi Selatan', 'Banten', 'Jawa Barat', 'Jawa Barat', 'Jawa Barat']
  const banks = ['Bank BCA', 'Bank Mandiri', 'Bank BRI', 'Bank BTN', 'Bank CIMB', 'Bank Danamon', 'Bank Permata', 'Bank OCBC']
  const genders = ['Laki-laki', 'Perempuan']

  let updatedCount = 0
  for (let i = 0; i < couriers.length; i++) {
    const courier = couriers[i]
    if (!courier.profile) continue

    const cityIndex = i % cities.length
    const bankIndex = i % banks.length
    
    // Generate account numbers
    const accountNumber = `${Math.floor(1000000000 + Math.random() * 9000000000)}`

    // Generate random birth date between 1985-2000
    const birthYear = 1985 + (i % 15)
    const birthMonth = 1 + (i % 12)
    const birthDay = 1 + (i % 28)

    await prisma.courierProfile.update({
      where: { id: courier.profile.id },
      data: {
        // Data Pribadi
        address: `Jl. ${courier.user.name.replace(/ /g, '')} No. ${i + 1}, ${cities[cityIndex]}`,
        city: cities[cityIndex],
        province: provinces[cityIndex],
        postalCode: `${10000 + (i * 100)}`,
        gender: genders[i % 2],
        dateOfBirth: new Date(`${birthYear}-${birthMonth.toString().padStart(2, '0')}-${birthDay.toString().padStart(2, '0')}`),
        
        // Data Bank
        bankName: banks[bankIndex],
        accountNumber: accountNumber,
        accountName: courier.user.name,
        
        // Dokumen (placeholder URLs - dalam implementasi nyata, ini akan di-upload)
        idCardNumber: `3175${1000000000 + i * 1000000}`,
        idCardPhoto: null, // URL to uploaded photo
        simPhoto: null,
        vehiclePhoto: null,
        
        // Foto Profil
        profilePhoto: 'https://api.dicebear.com/7.x/avataaars/png?seed=' + courier.user.name.replace(/ /g, ''),
        coverPhoto: null
      }
    })
    updatedCount++
  }

  console.log(`✅ Updated ${updatedCount} courier profiles`)

  // Summary
  const adminProfiles = await prisma.adminProfile.findMany({
    where: {
      phone: { not: null }
    }
  })

  const courierProfiles = await prisma.courierProfile.findMany({
    where: {
      address: { not: null }
    }
  })

  console.log('\n=== Summary ===')
  console.log(`Admin Profiles with data: ${adminProfiles.length}/${admins.length}`)
  console.log(`Courier Profiles with data: ${courierProfiles.length}/${couriers.length}`)

  await prisma.$disconnect()
  console.log('\n✅ Full seeding complete!')
}

seedFullProfiles()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
