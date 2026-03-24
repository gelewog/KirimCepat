/**
 * Script untuk mengupdate data customer dengan field baru:
 * - notes
 * - alternativePhones
 * - addressDetail
 * 
 * Cara menjalankan:
 * npx tsx prisma/update-customers.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function updateCustomers() {
  console.log('🚀 Memulai update data customer...\n')

  try {
    const customers = await prisma.customer.findMany()
    console.log(`📋 Total customers: ${customers.length}`)

    const notes = [
      'Customer tetap dengan transaksi rutin',
      'Priority customer, butuh layanan cepat',
      'Customer baru, perlu follow up berkala',
      'VIP customer dengan pengiriman berskala besar',
      'Customer reguler dengan pembayaran bulanan',
      'Customer sekali jalan, perlu pendekatan khusus',
      'Customer potensial untuk upgrade layanan',
      'Customer dengan kebutuhan spesifik',
      'Customer preferensial',
      'Customer biasa'
    ]

    const alternativePhonesList = [
      '["081234567890", "081234567891"]',
      '["085678901234", "085678901235"]',
      '["087654321098"]',
      '["081111111111", "082222222222", "083333333333"]',
      '["089999999999"]',
      '["081223344556", "081223344557"]',
      '["085500110011"]',
      '["087712345678"]',
      '["081298765432"]',
      '["089876543210"]'
    ]

    const addressDetails = [
      'Lantai 2, Ruang 201',
      'Gedung A, Lt. 3',
      'Komplek Ruko No. 15',
      'Toko di pinggir jalan utama',
      'Gedung B, Suite 501',
      'Rumah tingkat 2',
      'Kantor pusat',
      'Gudang belakang',
      'Ruko Cluster Green',
      'Perumahan elite blok A'
    ]

    let updatedCount = 0

    for (const customer of customers) {
      const randomNote = notes[Math.floor(Math.random() * notes.length)]
      const randomAltPhone = alternativePhonesList[Math.floor(Math.random() * alternativePhonesList.length)]
      const randomAddressDetail = addressDetails[Math.floor(Math.random() * addressDetails.length)]

      await prisma.customer.update({
        where: { id: customer.id },
        data: {
          notes: randomNote,
          alternativePhones: randomAltPhone,
          addressDetail: randomAddressDetail,
        }
      })
      updatedCount++
    }

    console.log(`\n✅ Berhasil mengupdate ${updatedCount} customers!`)

    // Tampilkan sample data
    console.log('\n📊 Sample data (5 pertama):')
    const sampleCustomers = await prisma.customer.findMany({
      take: 5,
      select: {
        name: true,
        addressDetail: true,
        notes: true,
        alternativePhones: true,
      }
    })

    for (const c of sampleCustomers) {
      console.log(`   - ${c.name}`)
      console.log(`     📍 Address Detail: ${c.addressDetail}`)
      console.log(`     📝 Notes: ${c.notes}`)
      console.log(`     📞 Alt Phones: ${c.alternativePhones}`)
    }

  } catch (error) {
    console.error('\n❌ Error saat mengupdate data:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

updateCustomers()
  .then(() => {
    console.log('\n👋 Selesai.')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Terjadi kesalahan:', error)
    process.exit(1)
  })
