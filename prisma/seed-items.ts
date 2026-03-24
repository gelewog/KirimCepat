import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('📦 Menambahkan data jenis barang dengan field lengkap...')

  const itemTypes = [
    { 
      name: 'Elektronik', 
      description: 'Barang elektronik seperti HP, laptop, dll',
      category: 'Elektronik',
      basePrice: 20000,
      weightMultiplier: 1.5,
      isFragile: true,
      requiresSpecialHandling: true,
      allowedVehicles: 'motor,mobil',
      minWeight: 0,
      maxWeight: 20,
      handlingInstructions: 'Hindari benturan dan kelembaban',
    },
    { 
      name: 'Pakaian', 
      description: 'Baju, celana dan aksesoris pakaian',
      category: 'Pakaian',
      basePrice: 10000,
      weightMultiplier: 1.0,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil,pickup',
      minWeight: 0,
      maxWeight: 50,
      handlingInstructions: null,
    },
    { 
      name: 'Makanan', 
      description: 'Makanan dan minuman yang tidak mudah basi',
      category: 'Makanan',
      basePrice: 15000,
      weightMultiplier: 1.2,
      isFragile: false,
      requiresSpecialHandling: true,
      allowedVehicles: 'motor,mobil',
      minWeight: 0,
      maxWeight: 30,
      handlingInstructions: 'Simpan di tempat kering',
    },
    { 
      name: 'Dokumen', 
      description: 'Surat penting, kontrak, ijazah, dll',
      category: 'Dokumen',
      basePrice: 8000,
      weightMultiplier: 0.5,
      isFragile: false,
      requiresSpecialHandling: true,
      allowedVehicles: 'motor,mobil',
      minWeight: 0,
      maxWeight: 5,
      handlingInstructions: 'Jaga kerahasiaan dokumen',
    },
    { 
      name: 'Barang Fragil', 
      description: 'Barang mudah pecah seperti kaca, keramik',
      category: 'Lainnya',
      basePrice: 25000,
      weightMultiplier: 2.0,
      isFragile: true,
      requiresSpecialHandling: true,
      allowedVehicles: 'mobil,pickup',
      minWeight: 0,
      maxWeight: 30,
      handlingInstructions: 'FRAGILE - Handle with care',
    },
    { 
      name: 'Perhiasan', 
      description: 'Cincin, kalung, gelang, dll',
      category: 'Lainnya',
      basePrice: 30000,
      weightMultiplier: 0.3,
      isFragile: false,
      requiresSpecialHandling: true,
      allowedVehicles: 'motor,mobil',
      minWeight: 0,
      maxWeight: 2,
      handlingInstructions: 'Barang berharga tinggi - Asuransi wajib',
    },
    { 
      name: 'Buku', 
      description: 'Buku, majalah, komik',
      category: 'Dokumen',
      basePrice: 12000,
      weightMultiplier: 1.0,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil,pickup',
      minWeight: 0,
      maxWeight: 50,
      handlingInstructions: null,
    },
    { 
      name: 'Alat Olahraga', 
      description: 'Alat olahraga dan fitness',
      category: 'Lainnya',
      basePrice: 18000,
      weightMultiplier: 1.5,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'mobil,pickup',
      minWeight: 0,
      maxWeight: 100,
      handlingInstructions: null,
    },
    { 
      name: 'Furniture', 
      description: 'Furniture kecil seperti kursi, meja',
      category: 'Kendaraan',
      basePrice: 35000,
      weightMultiplier: 3.0,
      isFragile: false,
      requiresSpecialHandling: true,
      allowedVehicles: 'pickup,truck',
      minWeight: 10,
      maxWeight: 200,
      handlingInstructions: 'Rakit sendiri - peralatan tidak termasuk',
    },
    { 
      name: 'Mainan', 
      description: 'Mainan anak-anak dan dewasa',
      category: 'Lainnya',
      basePrice: 15000,
      weightMultiplier: 1.0,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil,pickup',
      minWeight: 0,
      maxWeight: 30,
      handlingInstructions: null,
    },
  ]

  for (const item of itemTypes) {
    await prisma.itemType.upsert({
      where: { name: item.name },
      update: {},
      create: {
        name: item.name,
        description: item.description,
        category: item.category,
        basePrice: item.basePrice,
        weightMultiplier: item.weightMultiplier,
        isFragile: item.isFragile,
        requiresSpecialHandling: item.requiresSpecialHandling,
        allowedVehicles: item.allowedVehicles,
        minWeight: item.minWeight,
        maxWeight: item.maxWeight,
        handlingInstructions: item.handlingInstructions,
        isActive: true,
        usageCount: Math.floor(Math.random() * 100),
      },
    })
    console.log(`✅ Created: ${item.name}`)
  }

  console.log('✅ Data jenis barang berhasil ditambahkan!')
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
