/**
 * Script Seeding Komprehensif - Membuat banyak data untuk semua tabel
 * 
 * Cara menjalankan:
 * npx tsx prisma/seed-all.ts
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// Fungsi helper untuk generate random
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomDate(daysAgo: number): Date {
  const date = new Date()
  date.setDate(date.getDate() - randomInt(0, daysAgo))
  return date
}

function generateTrackingCode(): string {
  const prefix = 'KC'
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `${prefix}${timestamp}${random}`
}

// Data Indonesia
const cities = [
  'Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 
  'Makassar', 'Tangerang', 'Depok', 'Bekasi', 'Bogor',
  'Yogyakarta', 'Malang', 'Solo', 'Palembang', 'Pekanbaru',
  'Denpasar', 'Samarinda', 'Pontianak', 'Banjarmasin', 'Manado'
]

const provinces = [
  'DKI Jakarta', 'Jawa Timur', 'Jawa Barat', 'Sumatera Utara', 
  'Jawa Tengah', 'Sulawesi Selatan', 'Banten', 'Sumatera Selatan',
  'Yogyakarta', 'Bali', 'Kalimantan Timur', 'Kalimantan Barat',
  'Kalimantan Selatan', 'Sulawesi Utara'
]

const vehicleTypes = ['MOTOR', 'MOBIL', 'PICKUP']
const vehicleBrands = ['Honda', 'Toyota', 'Yamaha', 'Suzuki', 'Mitsubishi', 'Daihatsu']
const vehicleColors = ['Hitam', 'Putih', 'Merah', 'Biru', 'Abu-abu', 'Hijau']
const deliveryStatuses = ['MENUNGGU', 'DITERIMA_KURIR', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN', 'TERKIRIM', 'GAGAL']
const issueTypes = ['ALAMAT_SALAH', 'PENERIMA_TIDAK_ADA', 'RUSAK', 'HILANG', 'LAINNYA']
const achievementTypes = ['FIRST_DELIVERY', 'SPEED_DEMON', 'TOP_COURIER', 'EXCELLENT_RATING', 'NO_COMPLAINT', 'MARATHON']

async function seedSystemConfigs() {
  console.log('\n📝 Seeding System Configs...')
  
  const configs = [
    // General
    { key: 'app_name', value: 'Kirim Cepat', category: 'general' },
    { key: 'app_description', value: 'Layanan Pengiriman Barang Terpercaya', category: 'general' },
    { key: 'currency', value: 'IDR', category: 'general' },
    { key: 'timezone', value: 'Asia/Jakarta', category: 'general' },
    { key: 'date_format', value: 'dd/MM/yyyy', category: 'general' },
    { key: 'tracking_url', value: '/track', category: 'general' },
    { key: 'operating_hours', value: '08:00-20:00', category: 'general' },
    { key: 'supported_cities', value: cities.join(','), category: 'general' },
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

  for (const config of configs) {
    await prisma.systemConfig.upsert({
      where: { key: config.key },
      update: {},
      create: config,
    })
  }
  console.log(`   ✓ ${configs.length} system configs created`)
}

async function seedItemTypes() {
  console.log('\n📦 Seeding Item Types...')
  
  const itemTypes = [
    { name: 'Dokumen', description: 'Surat, proposal, kontrak', category: 'Dokumen', basePrice: 8000, weightMultiplier: 0.5, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil,pickup', minWeight: 0.1, maxWeight: 5, isPublic: true },
    { name: 'Paket Kecil', description: 'Barang kecil', category: 'Paket', basePrice: 15000, weightMultiplier: 1.0, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil,pickup', minWeight: 0.1, maxWeight: 10, isPublic: true },
    { name: 'Paket Medium', description: 'Barang ukuran sedang', category: 'Paket', basePrice: 25000, weightMultiplier: 1.5, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'mobil,pickup', minWeight: 5, maxWeight: 25, isPublic: true },
    { name: 'Paket Besar', description: 'Barang ukuran besar', category: 'Paket', basePrice: 50000, weightMultiplier: 2.0, isFragile: false, requiresSpecialHandling: true, allowedVehicles: 'pickup,mobil', minWeight: 20, maxWeight: 50, isPublic: true },
    { name: 'Makanan Ringan', description: 'Snack dan makanan kering', category: 'Makanan', basePrice: 12000, weightMultiplier: 1.0, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil', minWeight: 0.1, maxWeight: 15, isPublic: true },
    { name: 'Makanan Segar', description: 'Makanan segar', category: 'Makanan', basePrice: 20000, weightMultiplier: 1.2, isFragile: false, requiresSpecialHandling: true, allowedVehicles: 'motor,mobil', minWeight: 0.1, maxWeight: 10, isPublic: true },
    { name: 'Elektronik', description: 'Perangkat elektronik', category: 'Elektronik', basePrice: 30000, weightMultiplier: 1.0, isFragile: true, requiresSpecialHandling: true, allowedVehicles: 'motor,mobil,pickup', minWeight: 0.1, maxWeight: 15, isPublic: true },
    { name: 'Pakaian', description: 'Baju dan pakaian', category: 'Fashion', basePrice: 10000, weightMultiplier: 0.8, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil,pickup', minWeight: 0.1, maxWeight: 20, isPublic: true },
    { name: 'Barang Pecah Belah', description: 'Piring, gelas, vas', category: 'Fragile', basePrice: 25000, weightMultiplier: 1.5, isFragile: true, requiresSpecialHandling: true, allowedVehicles: 'motor,mobil', minWeight: 0.1, maxWeight: 15, isPublic: true },
    { name: 'Kosmetik', description: 'Produk perawatan', category: 'Personal Care', basePrice: 15000, weightMultiplier: 0.8, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil', minWeight: 0.1, maxWeight: 10, isPublic: true },
    { name: 'Buku', description: 'Buku dan majalah', category: 'Education', basePrice: 10000, weightMultiplier: 0.7, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil,pickup', minWeight: 0.1, maxWeight: 20, isPublic: true },
    { name: 'Mainan', description: 'Barang mainan', category: 'Hobby', basePrice: 18000, weightMultiplier: 1.0, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil', minWeight: 0.1, maxWeight: 15, isPublic: true },
    { name: 'Alat Musik', description: 'Instrumen musik', category: 'Hobby', basePrice: 35000, weightMultiplier: 1.5, isFragile: true, requiresSpecialHandling: true, allowedVehicles: 'mobil,pickup', minWeight: 1, maxWeight: 30, isPublic: true },
    { name: 'Olahraga', description: 'Alat olahraga', category: 'Sport', basePrice: 20000, weightMultiplier: 1.2, isFragile: false, requiresSpecialHandling: false, allowedVehicles: 'motor,mobil,pickup', minWeight: 0.5, maxWeight: 40, isPublic: true },
    { name: 'Farmasi', description: 'Obat dan vitamin', category: 'Health', basePrice: 22000, weightMultiplier: 0.5, isFragile: false, requiresSpecialHandling: true, allowedVehicles: 'motor,mobil', minWeight: 0.1, maxWeight: 5, isPublic: true },
  ]

  for (const itemType of itemTypes) {
    await prisma.itemType.upsert({
      where: { name: itemType.name },
      update: {},
      create: itemType,
    })
  }
  console.log(`   ✓ ${itemTypes.length} item types created`)
}

async function seedCustomers() {
  console.log('\n👥 Seeding Customers (50 customers)...')
  
  const customerNames = [
    'Toko Maju Jaya', 'PT Sumber Rejeki', 'Rumah Makan Lek Hasan',
    'Toko Elektronik Sejahtera', 'Butik Fashion Cantik', 'Apotek Sehat Selalu',
    'Toko Buku Cerdik', 'PT Industri Maju', 'Toko Grosir Murah',
    'Restoran Sedap', 'Kedai Kopi Enak', 'Toko Mainan Anak',
    'Salon Kecantikan', 'Toko Furniture Harmoni', 'PT Dagang Jaya',
    'Toko Oleh-Oleh', 'Galeri Seni', 'Toko Komputer',
    'Butik Sepatu', 'Toko Tas Kulit', 'Jasa Ekspedisi',
    'PT Logistik Indonesia', 'Toko Ban Mobil', 'Suku Cadang Motor',
    'Toko Listrik', 'Material Bangunan', 'Toko Cat',
    'Toko Besi', 'Distributor Minuman', 'Pabrik Makanan',
    'Toko Offline', 'Web Fashion', 'Store Electronics',
    'Grosir Sembako', 'Toko Roti Fresh', 'Kedai Durian',
    'Toko Hp', 'Bengkel Motor', 'Toko Accesories',
    'PT Shipping Indo', 'Cargo Express', 'JNE代理',
    'Toko Herbal', 'Apotek Kimia', 'Toko Optik',
    'Toko Kacamata', 'Dealer Mobil', 'Bengkel Mobil',
    'Toko Ban', 'Service AC', 'Toko Sparepart'
  ]

  const customers = []
  for (let i = 0; i < 50; i++) {
    customers.push({
      name: customerNames[i] || `Toko ${i + 1}`,
      phone: `08${randomInt(11, 99)}${randomInt(10000000, 99999999)}`,
      email: `customer${i + 1}@example.com`,
      address: `Jl. ${randomItem(['Merdeka', 'Sudirman', 'Thamrin', 'Asia Afrika', 'Dago', 'Braga'])} No. ${randomInt(1, 200)}`,
      city: randomItem(cities),
      province: randomItem(provinces),
      postalCode: `${randomInt(10000, 99999)}`,
      tags: JSON.stringify([randomItem(['vip', 'regular', 'new', 'priority'])]),
      isActive: Math.random() > 0.1,
    })
  }

  for (const customer of customers) {
    await prisma.customer.create({ data: customer })
  }
  console.log(`   ✓ ${customers.length} customers created`)
}

async function seedCouriers() {
  console.log('\n🏍️ Seeding Couriers (30 couriers)...')
  
  // Ambil user yang ada dengan role COURIER
  const users = await prisma.user.findMany({ where: { role: 'COURIER' } })
  
  // Jika belum ada user courier, buat baru
  let couriers = []
  const courierNames = [
    'Ahmad Fauzi', 'Budi Santoso', 'Deni Wijaya', 'Eko Prasetyo', 'Fajar Nugroho',
    'Hendra Setiawan', 'Indra Gunawan', 'Joko Pramono', 'Kurniaawan', 'Lukman Hakim',
    'Muhammad Iqbal', 'Nico Tanoto', 'Oscar Wahyudi', 'Putra Pratama', 'Rizky Akbar',
    'Sandi Firmansah', 'Toni Hermawan', 'Udin Rosidin', 'Vino Armando', 'Wahyu Nugroho',
    'Yusuf Rahman', 'Zainal Abidin', 'Adi Saputra', 'Bayu Prakoso', 'Candra Dewi',
    'Dedi Kurniawan', 'Eri Santoso', 'Feri Irawan', 'Galih Pratama', 'Hadi Wijaya'
  ]
  
  for (let i = 0; i < 30; i++) {
    // Buat atau ambil user courier
    let user = users[i]
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: courierNames[i],
          email: `courier${i + 1}@kirimcepat.com`,
          password: await bcrypt.hash('password123', 10),
          role: 'COURIER',
          status: 'ACTIVE',
        }
      })
    }
    
    // Cek apakah courier sudah ada untuk user ini
    let courier = await prisma.courier.findUnique({
      where: { userId: user.id }
    })
    
    // Jika courier belum ada, buat baru
    if (!courier) {
      courier = await prisma.courier.create({
        data: {
          userId: user.id,
          phone: `08${randomInt(11, 99)}${randomInt(10000000, 99999999)}`,
          vehicleType: randomItem(vehicleTypes),
          licensePlate: `B ${randomInt(1000, 9999)} ${String.fromCharCode(65 + randomInt(0, 25))}`,
          brand: randomItem(vehicleBrands),
          year: randomInt(2015, 2024),
          color: randomItem(vehicleColors),
          simNumber: `SIM${randomInt(100000000, 999999999)}`,
          isVerified: Math.random() > 0.2,
        }
      })
    }
    couriers.push(courier)
  }
  console.log(`   ✓ ${couriers.length} couriers created/updated`)
  return couriers
}

async function seedCourierSettings(couriers: any[]) {
  console.log('\n⚙️ Seeding Courier Settings (per-kurir)...')
  
  const languages = ['id', 'en', 'ms']
  
  for (const courier of couriers) {
    // Courier notifications setting
    await prisma.systemConfig.upsert({
      where: { key: `courier_notifications_${courier.id}` },
      update: {},
      create: {
        key: `courier_notifications_${courier.id}`,
        value: Math.random() > 0.3 ? 'true' : 'false',
        category: 'courier_settings'
      }
    })
    
    // Courier language setting
    await prisma.systemConfig.upsert({
      where: { key: `courier_language_${courier.id}` },
      update: {},
      create: {
        key: `courier_language_${courier.id}`,
        value: languages[Math.floor(Math.random() * languages.length)],
        category: 'courier_settings'
      }
    })
    
    // Courier dark mode setting
    await prisma.systemConfig.upsert({
      where: { key: `courier_darkMode_${courier.id}` },
      update: {},
      create: {
        key: `courier_darkMode_${courier.id}`,
        value: Math.random() > 0.7 ? 'true' : 'false',
        category: 'courier_settings'
      }
    })
    
    // Courier bank account (example of other per-courier config)
    await prisma.systemConfig.upsert({
      where: { key: `courier_bank_${courier.id}` },
      update: {},
      create: {
        key: `courier_bank_${courier.id}`,
        value: JSON.stringify({
          bankName: 'BCA',
          accountNumber: `${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
          accountName: `Courier ${courier.id}`
        }),
        category: 'courier_settings'
      }
    })
  }
  
  console.log(`   ✓ ${couriers.length * 4} courier settings created`)
}

async function seedDeliveries(couriers: any[]) {
  console.log('\n📄 Seeding Deliveries (200 deliveries)...')
  
  const customers = await prisma.customer.findMany()
  
  const senderNames = [
    'Toko Sumber Rejeki', 'PT Maju Jaya', 'Warehouse Pusat',
    'Gudang Jakarta', 'Distributor Bandung', 'Pabrik Surabaya',
    'Toko Grosir', 'CV Logistik', 'UD Dagang', 'PT Indo Makmur'
  ]
  
  const receiverNames = [
    'Budi Santoso', 'Siti Rahayu', 'Ahmad Fauzi', 'Dewi Lestari',
    'Rudi Hermawan', 'Maya Putri', 'Joko Widodo', 'Lisa Permata',
    'Dedi Kurniawan', 'Wati Sari', 'Pak Hadi', 'Ibu Siti', 
    'Pak Budi', 'Ibu Dewi', 'Pak Eko', 'Ibu Maya', 'Pak Anto'
  ]
  
  const deliveries = []
  for (let i = 0; i < 200; i++) {
    const status = randomItem(deliveryStatuses)
    const courierId = status !== 'MENUNGGU' ? randomItem(couriers).id : null
    const createdAt = randomDate(60)
    const customerId = randomItem(customers).id
    const senderName = randomItem(senderNames)
    const receiverName = randomItem(receiverNames)
    const senderPhone = `08${randomInt(11, 99)}${randomInt(10000000, 99999999)}`
    const receiverPhone = `08${randomInt(11, 99)}${randomInt(10000000, 99999999)}`
    
    const delivery = await prisma.delivery.create({
      data: {
        trackingCode: generateTrackingCode(),
        senderName: senderName,
        senderPhone: senderPhone,
        receiverName: receiverName,
        receiverPhone: receiverPhone,
        status,
        courierId,
        customerId,
        // Create address relation
        address: {
          create: {
            senderName: senderName,
            senderPhone: senderPhone,
            senderEmail: `sender${i}@example.com`,
            senderAddress: `Jl. ${randomItem(['Merdeka', 'Sudirman', 'Thamrin'])} No. ${randomInt(1, 100)}`,
            senderCity: randomItem(cities),
            senderProvince: randomItem(provinces),
            senderPostalCode: `${randomInt(10000, 99999)}`,
            receiverName: receiverName,
            receiverPhone: receiverPhone,
            receiverAddress: `Jl. ${randomItem(['Diponegoro', 'Ahmad Yani', 'Pangeran Diponegoro'])} No. ${randomInt(1, 150)}`,
            receiverCity: randomItem(cities),
            receiverProvince: randomItem(provinces),
            receiverPostalCode: `${randomInt(10000, 99999)}`,
          }
        },
        // Create package relation
        package: {
          create: {
            weight: randomInt(1, 30),
            isFragile: Math.random() > 0.7,
            isDangerous: false,
            isPerishable: Math.random() > 0.8,
          }
        },
        // Create service relation
        service: {
          create: {
            serviceType: randomItem(['REGULAR', 'EXPRESS', 'SAME_DAY', 'ECONOMY']),
            totalCost: randomInt(15000, 100000),
            shippingCost: randomInt(10000, 80000),
            insuranceCost: Math.random() > 0.5 ? randomInt(1000, 10000) : 0,
            packagingCost: randomInt(1000, 5000),
            isInsurance: Math.random() > 0.5,
            isCOD: Math.random() > 0.8,
            codAmount: Math.random() > 0.8 ? randomInt(100000, 1000000) : 0,
          }
        },
        // Create schedule relation
        schedule: {
          create: {
            scheduleDate: createdAt,
            scheduleTimeSlot: randomItem(['08:00-12:00', '12:00-16:00', '16:00-20:00']),
            distance: randomInt(1, 50),
            estimatedDeliveryAt: new Date(createdAt.getTime() + randomInt(1, 7) * 24 * 60 * 60 * 1000),
          }
        },
      }
    })
    deliveries.push(delivery)
  }
  console.log(`   ✓ ${deliveries.length} deliveries created`)
  return deliveries
}

async function seedDeliveryLogs(deliveries: any[]) {
  console.log('\n📋 Seeding Delivery Logs (500 logs)...')
  
  const users = await prisma.user.findMany()
  
  let logCount = 0
  for (const delivery of deliveries.slice(0, 100)) {
    const numLogs = randomInt(2, 5)
    const statuses = ['MENUNGGU', 'DITERIMA_KURIR', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN', 'TERKIRIM']
    const statusIndex = statuses.indexOf(delivery.status)
    
    for (let i = 0; i <= statusIndex && i < statuses.length; i++) {
      await prisma.deliveryLog.create({
        data: {
          deliveryId: delivery.id,
          status: statuses[i],
          note: `Status update: ${statuses[i]}`,
          createdBy: users[0]?.id || 1,
          createdAt: new Date(delivery.createdAt.getTime() + i * 60 * 60 * 1000),
        }
      })
      logCount++
    }
  }
  console.log(`   ✓ ${logCount} delivery logs created`)
}

async function seedProofOfDeliveries(deliveries: any[]) {
  console.log('\n📸 Seeding Proof of Deliveries (100 proofs)...')
  
  const deliveredDeliveries = deliveries.filter(d => d.status === 'TERKIRIM')
  const proofDeliveries = deliveredDeliveries.slice(0, 100)
  
  let count = 0
  for (const delivery of proofDeliveries) {
    await prisma.proofOfDelivery.create({
      data: {
        deliveryId: delivery.id,
        imageUrl: `/uploads/proof_${delivery.id}.jpg`,
        createdAt: delivery.updatedAt || new Date(),
      }
    })
    count++
  }
  console.log(`   ✓ ${count} proof of deliveries created`)
}

async function seedEarnings(deliveries: any[]) {
  console.log('\n💰 Seeding Earnings (150 earnings)...')
  
  const deliveredDeliveries = deliveries.filter(d => d.status === 'TERKIRIM')
  
  let count = 0
  for (const delivery of deliveredDeliveries.slice(0, 150)) {
    if (delivery.courierId) {
      const baseFee = 15000
      const distanceFee = (delivery.distance || 10) * 2000
      const bonus = Math.random() > 0.8 ? randomInt(5000, 20000) : 0
      
      await prisma.earning.create({
        data: {
          courierId: delivery.courierId,
          deliveryId: delivery.id,
          amount: baseFee + distanceFee + bonus,
          baseFee,
          distanceFee,
          bonus,
          period: 'DAILY',
          paidAt: Math.random() > 0.3 ? randomDate(30) : null,
          createdAt: randomDate(30),
        }
      })
      count++
    }
  }
  console.log(`   ✓ ${count} earnings created`)
}

async function seedCourierLocations(couriers: any[]) {
  console.log('\📍 Seeding Courier Locations (500 locations)...')
  
  const jakartaLat = -6.2
  const jakartaLng = 106.8
  
  let count = 0
  for (const courier of couriers.slice(0, 20)) {
    for (let i = 0; i < 25; i++) {
      await prisma.courierLocation.create({
        data: {
          courierId: courier.id,
          latitude: jakartaLat + (Math.random() - 0.5) * 0.2,
          longitude: jakartaLng + (Math.random() - 0.5) * 0.2,
          accuracy: randomInt(5, 20),
          speed: randomInt(0, 60),
          heading: randomInt(0, 360),
          battery: randomInt(20, 100),
          isOnline: Math.random() > 0.1,
          timestamp: randomDate(7),
        }
      })
      count++
    }
  }
  console.log(`   ✓ ${count} courier locations created`)
}

async function seedCourierAchievements(couriers: any[]) {
  console.log('\n🏆 Seeding Courier Achievements (120 achievements)...')
  
  let count = 0
  for (const courier of couriers.slice(0, 30)) {
    const numAchievements = randomInt(2, 5)
    const shuffled = [...achievementTypes].sort(() => 0.5 - Math.random())
    
    for (let i = 0; i < numAchievements; i++) {
      const isCompleted = Math.random() > 0.3
      
      // Check if achievement already exists
      const existing = await prisma.courierAchievement.findFirst({
        where: {
          courierId: courier.id,
          achievementType: shuffled[i]
        }
      })
      
      if (!existing) {
        await prisma.courierAchievement.create({
          data: {
            courierId: courier.id,
            achievementType: shuffled[i],
            title: `${shuffled[i].replace(/_/g, ' ')} - ${courier.userId}`,
            description: `Achievement untuk courier ${courier.id}`,
            target: randomInt(5, 50),
            progress: isCompleted ? randomInt(5, 50) : randomInt(0, 4),
            isCompleted,
            completedAt: isCompleted ? randomDate(30) : null,
            reward: isCompleted ? randomInt(10000, 100000) : null,
            createdAt: randomDate(60),
          }
        })
        count++
      }
    }
  }
  console.log(`   ✓ ${count} courier achievements created`)
}

async function seedCourierRatings(deliveries: any[]) {
  console.log('\n⭐ Seeding Courier Ratings (80 ratings)...')
  
  const deliveredDeliveries = deliveries.filter(d => d.status === 'TERKIRIM')
  
  let count = 0
  for (const delivery of deliveredDeliveries.slice(0, 80)) {
    if (delivery.courierId) {
      await prisma.courierRating.create({
        data: {
          deliveryId: delivery.id,
          courierId: delivery.courierId,
          rating: randomInt(3, 5),
          note: randomItem(['Pengiriman cepat', 'Terima kasih', 'Kurir ramah', 'Paket aman sampai', 'Sangat memuaskan', null]),
          createdAt: randomDate(30),
        }
      })
      count++
    }
  }
  console.log(`   ✓ ${count} courier ratings created`)
}

async function seedPushNotifications() {
  console.log('\n🔔 Seeding Push Notifications (100 notifications)...')
  
  const users = await prisma.user.findMany()
  
  let count = 0
  for (const user of users.slice(0, 10)) {
    for (let i = 0; i < 10; i++) {
      await prisma.pushNotification.create({
        data: {
          userId: user.id,
          title: randomItem(['Paket baru', 'Update pengiriman', 'Bonus tersedia', 'Rating masuk', 'System update']),
          body: randomItem([
            'Ada paket baru yang perlu dikirim',
            'Status pengiriman telah diperbarui',
            'Anda mendapat bonus pengiriman',
            'Customer memberikan rating',
            'Sistem akan maintenance malam ini'
          ]),
          data: JSON.stringify({ deliveryId: randomInt(1, 100) }),
          type: randomItem(['JOB', 'SYSTEM', 'PROMO', 'GENERAL']),
          isRead: Math.random() > 0.5,
          isDeleted: Math.random() > 0.9,
          createdAt: randomDate(14),
        }
      })
      count++
    }
  }
  console.log(`   ✓ ${count} push notifications created`)
}

async function seedDeliveryIssues(deliveries: any[]) {
  console.log('\n⚠️ Seeding Delivery Issues (30 issues)...')
  
  const users = await prisma.user.findMany()
  
  let count = 0
  for (const delivery of deliveries.slice(0, 30)) {
    if (delivery.courierId) {
      await prisma.deliveryIssue.create({
        data: {
          deliveryId: delivery.id,
          reporterId: users[0]?.id || 1,
          issueType: randomItem(issueTypes),
          description: randomItem([
            'Alamat yang diberikan tidak jelas',
            'Penerima tidak dapat dihubungi',
            'Paket mengalami kerusakan',
            'Terjadi kesalahan alamat',
            'Lainnya'
          ]),
          evidenceUrl: Math.random() > 0.5 ? `/uploads/issue_${delivery.id}.jpg` : null,
          status: randomItem(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']),
          resolvedBy: Math.random() > 0.5 ? users[0]?.id || 1 : null,
          resolution: Math.random() > 0.5 ? 'Masalah telah diselesaikan' : null,
          resolvedAt: Math.random() > 0.5 ? randomDate(7) : null,
          createdAt: randomDate(30),
        }
      })
      count++
    }
  }
  console.log(`   ✓ ${count} delivery issues created`)
}

async function seedAuditLogs() {
  console.log('\n📊 Seeding Audit Logs (100 audit logs)...')
  
  const users = await prisma.user.findMany()
  const actions = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'ASSIGN']
  const entities = ['delivery', 'courier', 'customer', 'user', 'earning']
  
  let count = 0
  for (let i = 0; i < 100; i++) {
    await prisma.auditLog.create({
      data: {
        userId: users[randomInt(0, users.length - 1)]?.id || 1,
        action: randomItem(actions),
        entity: randomItem(entities),
        entityId: randomInt(1, 50),
        details: JSON.stringify({ action: 'audit', timestamp: new Date() }),
        createdAt: randomDate(30),
      }
    })
    count++
  }
  console.log(`   ✓ ${count} audit logs created`)
}

async function main() {
  console.log('🚀 Starting comprehensive seed...')
  console.log('='.repeat(50))

  try {
    // Seed dalam urutan yang benar (menghindari constraint error)
    await seedSystemConfigs()
    await seedItemTypes()
    await seedCustomers()
    const couriers = await seedCouriers()
    await seedCourierSettings(couriers) // Seed per-kurir settings
    const deliveries = await seedDeliveries(couriers)
    
    // Seed tabel-tabel yang bergantung pada deliveries
    await seedDeliveryLogs(deliveries)
    await seedProofOfDeliveries(deliveries)
    await seedEarnings(deliveries)
    await seedCourierRatings(deliveries)
    await seedDeliveryIssues(deliveries)
    
    // Seed tabel-tabel independen
    await seedCourierLocations(couriers)
    await seedCourierAchievements(couriers)
    await seedPushNotifications()
    await seedAuditLogs()

    console.log('\n' + '='.repeat(50))
    console.log('✅ All seeding completed successfully!')
    console.log('='.repeat(50))
    
    // Tampilkan ringkasan
    console.log('\n📈 Database Summary:')
    console.log(`   - Users: ${await prisma.user.count()}`)
    console.log(`   - Couriers: ${await prisma.courier.count()}`)
    console.log(`   - Customers: ${await prisma.customer.count()}`)
    console.log(`   - Deliveries: ${await prisma.delivery.count()}`)
    console.log(`   - Item Types: ${await prisma.itemType.count()}`)
    console.log(`   - System Configs: ${await prisma.systemConfig.count()}`)
    console.log(`   - Delivery Logs: ${await prisma.deliveryLog.count()}`)
    console.log(`   - Proof of Deliveries: ${await prisma.proofOfDelivery.count()}`)
    console.log(`   - Earnings: ${await prisma.earning.count()}`)
    console.log(`   - Courier Locations: ${await prisma.courierLocation.count()}`)
    console.log(`   - Courier Achievements: ${await prisma.courierAchievement.count()}`)
    console.log(`   - Courier Ratings: ${await prisma.courierRating.count()}`)
    console.log(`   - Push Notifications: ${await prisma.pushNotification.count()}`)
    console.log(`   - Delivery Issues: ${await prisma.deliveryIssue.count()}`)
    console.log(`   - Audit Logs: ${await prisma.auditLog.count()}`)
    
  } catch (error) {
    console.error('\n❌ Seeding failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

main()
  .then(() => {
    console.log('\n👋 Seed process completed.')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Fatal error:', error)
    process.exit(1)
  })
