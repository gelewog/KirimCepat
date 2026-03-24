import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding GPS locations for couriers...')

  // Get all verified couriers
  const couriers = await prisma.courier.findMany({
    where: { isVerified: true },
    include: {
      user: true,
      locations: {
        orderBy: { timestamp: 'desc' },
        take: 1
      }
    }
  })

  console.log(`Found ${couriers.length} verified couriers`)

  // Sample locations around Jakarta
  const jakartaLocations = [
    { lat: -6.1754, lng: 106.8275 }, // Jakarta Pusat
    { lat: -6.1854, lng: 106.8175 }, // Menteng
    { lat: -6.1654, lng: 106.8375 }, // Harmoni
    { lat: -6.1954, lng: 106.8475 }, // Slipi
    { lat: -6.1554, lng: 106.8075 }, // Tanjung Priok
    { lat: -6.2054, lng: 106.8275 }, // Palmerah
    { lat: -6.1454, lng: 106.8575 }, // Cengkareng
    { lat: -6.2254, lng: 106.8375 }, // Kebon Jeruk
  ]

  let locationsCreated = 0

  for (const courier of couriers) {
    // Skip if courier already has recent location (within last 5 minutes)
    const hasRecentLocation = courier.locations[0] && 
      new Date(courier.locations[0].timestamp) > new Date(Date.now() - 5 * 60 * 1000)
    
    if (hasRecentLocation) {
      console.log(`Skipping courier ${courier.user.name} - has recent location`)
      continue
    }

    // Random location around Jakarta
    const baseLocation = jakartaLocations[Math.floor(Math.random() * jakartaLocations.length)]
    const lat = baseLocation.lat + (Math.random() - 0.5) * 0.05
    const lng = baseLocation.lng + (Math.random() - 0.5) * 0.05

    // Random stats
    const isOnline = Math.random() > 0.2
    const battery = Math.floor(50 + Math.random() * 50)
    const speed = isOnline ? Math.floor(Math.random() * 40) : 0
    const isActive = isOnline && Math.random() > 0.5

    await prisma.courierLocation.create({
      data: {
        courierId: courier.id,
        latitude: lat,
        longitude: lng,
        accuracy: 10 + Math.random() * 20,
        speed: speed,
        heading: Math.floor(Math.random() * 360),
        battery: battery,
        isOnline: isOnline,
      }
    })

    locationsCreated++
    console.log(`Created location for courier: ${courier.user.name} (${lat.toFixed(4)}, ${lng.toFixed(4)})`)
  }

  console.log(`\n✅ Successfully created ${locationsCreated} GPS locations!`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
