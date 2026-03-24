import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed data...')

  // ============================================
  // Seed Admin User
  // ============================================
  console.log('👤 Seeding Admin User...')
  
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@kirimcepat.com' },
    update: {},
    create: {
      name: 'Administrator',
      email: 'admin@kirimcepat.com',
      password: hashedPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  })

  console.log('✅ Admin user created:', adminUser.email)

  // ============================================
  // Seed System Config
  // ============================================
  console.log('📝 Seeding System Config...')
  
  const systemConfigs = [
    // General
    { key: 'app_name', value: 'Kirim Cepat', category: 'general' },
    { key: 'app_description', value: 'Layanan Pengiriman Barang Terpercaya', category: 'general' },
    { key: 'currency', value: 'IDR', category: 'general' },
    { key: 'timezone', value: 'Asia/Jakarta', category: 'general' },
    { key: 'date_format', value: 'dd/MM/yyyy', category: 'general' },
    { key: 'tracking_url', value: '/track', category: 'general' },
    { key: 'operating_hours', value: '08:00-20:00', category: 'general' },
    { key: 'supported_cities', value: 'Jakarta,Surabaya,Bandung,Medan,Semarang', category: 'general' },
    { key: 'referral_enabled', value: 'false', category: 'general' },
    
    // Pricing
    { key: 'base_price', value: '15000', category: 'pricing' },
    { key: 'price_per_km', value: '2000', category: 'pricing' },
    { key: 'min_weight', value: '1', category: 'pricing' },
    { key: 'max_weight', value: '50', category: 'pricing' },
    { key: 'insurance_enabled', value: 'false', category: 'pricing' },
    { key: 'insurance_rate', value: '1', category: 'pricing' },
    
    // Commission
    { key: 'commission_rate', value: '20', category: 'commission' },
    
    // Withdrawal
    { key: 'min_withdraw', value: '50000', category: 'withdrawal' },
    
    // Delivery
    { key: 'auto_assign_enabled', value: 'true', category: 'delivery' },
    { key: 'max_retry_failed', value: '3', category: 'delivery' },
    { key: 'delivery_timeout_hours', value: '48', category: 'delivery' },
    
    // Courier
    { key: 'max_active_jobs', value: '10', category: 'courier' },
    
    // Contact
    { key: 'contact_email', value: 'info@kirimcepat.com', category: 'contact' },
    { key: 'contact_phone', value: '0812-3456-7890', category: 'contact' },
    
    // Notifications
    { key: 'push_notification_enabled', value: 'true', category: 'notification' },
    { key: 'email_notification_enabled', value: 'true', category: 'notification' },
    { key: 'sms_notification_enabled', value: 'true', category: 'notification' },
    
    // System
    { key: 'maintenance_mode', value: 'false', category: 'system' },
    { key: 'version', value: '1.0.0', category: 'system' },
  ]

  for (const config of systemConfigs) {
    await prisma.systemConfig.upsert({
      where: { key: config.key },
      update: {},
      create: config,
    })
  }

  // ============================================
  // Seed Item Types
  // ============================================
  console.log('📦 Seeding Item Types...')
  
  const itemTypes = [
    {
      name: 'Dokumen',
      description: 'Surat, proposal, kontrak, dan dokumen penting lainnya',
      category: 'Dokumen',
      basePrice: 8000,
      weightMultiplier: 0.5,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil,pickup',
      minWeight: 0.1,
      maxWeight: 5,
      handlingInstructions: 'Jaga tetap kering',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Paket Kecil',
      description: 'Barang kecil seperti aksesoris, elektronik kecil, clothes',
      category: 'Paket',
      basePrice: 15000,
      weightMultiplier: 1.0,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil,pickup',
      minWeight: 0.1,
      maxWeight: 10,
      handlingInstructions: 'Handle with care',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Paket Medium',
      description: 'Barang ukuran sedang seperti peralatan rumah tangga kecil',
      category: 'Paket',
      basePrice: 25000,
      weightMultiplier: 1.5,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'mobil,pickup',
      minWeight: 5,
      maxWeight: 25,
      handlingInstructions: 'Tidak boleh dibalik',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Paket Besar',
      description: 'Barang ukuran besar seperti furniture, peralatan besar',
      category: 'Paket',
      basePrice: 50000,
      weightMultiplier: 2.0,
      isFragile: false,
      requiresSpecialHandling: true,
      allowedVehicles: 'pickup,mobil',
      minWeight: 20,
      maxWeight: 50,
      handlingInstructions: 'Memlukan 2 orang untuk mengangkat',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Makanan Ringan',
      description: 'Makanan kering, snack, dan produk food yang tidak mudah rusak',
      category: 'Makanan',
      basePrice: 12000,
      weightMultiplier: 1.0,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil',
      minWeight: 0.1,
      maxWeight: 15,
      handlingInstructions: 'Jauhkan dari sinar matahari langsung',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Makanan Segar',
      description: 'Makanan segar yang memerlukan pendingin',
      category: 'Makanan',
      basePrice: 20000,
      weightMultiplier: 1.2,
      isFragile: false,
      requiresSpecialHandling: true,
      allowedVehicles: 'motor,mobil',
      minWeight: 0.1,
      maxWeight: 10,
      handlingInstructions: 'Harus dibawa dengan box pendingin',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Elektronik',
      description: 'Perangkat elektronik seperti HP, laptop, tablet',
      category: 'Elektronik',
      basePrice: 30000,
      weightMultiplier: 1.0,
      isFragile: true,
      requiresSpecialHandling: true,
      allowedVehicles: 'motor,mobil,pickup',
      minWeight: 0.1,
      maxWeight: 15,
      handlingInstructions: 'Fragile - Tidak boleh dibanting atau dibalik',
      sampleImage: '/images/items/electronics.jpg',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Pakaian',
      description: 'Baju, celana, jas, dan pakaian jadi lainnya',
      category: 'Fashion',
      basePrice: 10000,
      weightMultiplier: 0.8,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil,pickup',
      minWeight: 0.1,
      maxWeight: 20,
      handlingInstructions: 'Lipat dengan rapih',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Barang Pecah Belah',
      description: 'Piring, gelas, vas, dan keramik lainnya',
      category: 'Fragile',
      basePrice: 25000,
      weightMultiplier: 1.5,
      isFragile: true,
      requiresSpecialHandling: true,
      allowedVehicles: 'motor,mobil',
      minWeight: 0.1,
      maxWeight: 15,
      handlingInstructions: 'FRAGILE - Sangat rapuh, jangan dibanting',
      isPublic: true,
      usageCount: 0,
    },
    {
      name: 'Kosmetik',
      description: 'Produk perawatan tubuh, makeup, parfum',
      category: 'Personal Care',
      basePrice: 15000,
      weightMultiplier: 0.8,
      isFragile: false,
      requiresSpecialHandling: false,
      allowedVehicles: 'motor,mobil',
      minWeight: 0.1,
      maxWeight: 10,
      handlingInstructions: 'Jauhkan dari panas',
      isPublic: true,
      usageCount: 0,
    },
  ]

  for (const itemType of itemTypes) {
    await prisma.itemType.upsert({
      where: { name: itemType.name },
      update: itemType,
      create: itemType,
    })
  }

  // ============================================
  // Seed Sample Customers
  // ============================================
  console.log('👥 Seeding Sample Customers...')
  
  const customers = [
    {
      name: 'Toko Maju Jaya',
      phone: '081234567890',
      email: 'toko@majujaya.com',
      address: 'Jl. Merdeka No. 45',
      city: 'Jakarta',
      province: 'DKI Jakarta',
      postalCode: '10110',
      tags: JSON.stringify(['toko', 'regular']),
      isActive: true,
    },
    {
      name: 'PT Sumber Rejeki',
      phone: '081234567891',
      email: 'info@sumberrekaji.com',
      address: 'Jl. Sudirman No. 123',
      city: 'Surabaya',
      province: 'Jawa Timur',
      postalCode: '60271',
      tags: JSON.stringify(['perusahaan', 'vip']),
      isActive: true,
    },
    {
      name: 'Rumah Makan Lek Hasan',
      phone: '081234567892',
      email: 'lekhasan@gmail.com',
      address: 'Jl. Asia Afrika No. 78',
      city: 'Bandung',
      province: 'Jawa Barat',
      postalCode: '40111',
      tags: JSON.stringify(['restoran', 'regular']),
      isActive: true,
    },
  ]

  // Use create with ignoreErrors for customers
  for (const customer of customers) {
    try {
      await prisma.customer.create({
        data: customer,
      })
    } catch (e) {
      // Ignore if already exists
      console.log(`Customer ${customer.name} already exists or error:`, (e as Error).message)
    }
  }

  console.log('✅ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
