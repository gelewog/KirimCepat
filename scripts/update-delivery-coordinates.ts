/**
 * Script untuk mengupdate data koordinat GPS pada tabel deliveries
 * Berdasarkan alamat yang sudah ada di database
 * 
 * Cara menjalankan: npx ts-node scripts/update-delivery-coordinates.ts
 * Atau: npm run update-coords
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Sample coordinates untuk kota-kota di Indonesia
// Dalam implementasi nyata, gunakan Google Maps Geocoding API
const cityCoordinates: Record<string, { lat: number; lng: number }> = {
  'jakarta': { lat: -6.2088, lng: 106.8456 },
  'jakarta pusat': { lat: -6.1751, lng: 106.8650 },
  'jakarta selatan': { lat: -6.2615, lng: 106.8116 },
  'jakarta utara': { lat: -6.1389, lng: 106.8814 },
  'jakarta barat': { lat: -6.1686, lng: 106.9176 },
  'jakarta timur': { lat: -6.2250, lng: 106.9017 },
  'tangerang': { lat: -6.1784, lng: 106.6300 },
  'bekasi': { lat: -6.2329, lng: 106.9926 },
  'bogor': { lat: -6.5950, lng: 106.8161 },
  'bandung': { lat: -6.9175, lng: 107.6191 },
  'surabaya': { lat: -7.2575, lng: 112.7521 },
  'medan': { lat: 3.5881, lng: 98.6734 },
  'semarang': { lat: -6.9667, lng: 110.4205 },
  'yogyakarta': { lat: -7.7956, lng: 110.3695 },
  'makassar': { lat: -5.1427, lng: 119.4126 },
  'palembang': { lat: -2.9915, lng: 104.7618 },
  'pekanbaru': { lat: 0.5071, lng: 101.4478 },
  'denpasar': { lat: -8.6525, lng: 115.2192 },
  'manado': { lat: 1.4748, lng: 124.8421 },
  'lampung': { lat: -5.4302, lng: 105.2624 },
}

// Koordinat default untuk Indonesia
const defaultCoords = { lat: -6.200000, lng: 106.816666 }

function getCoordinatesFromAddress(address: string | null, city: string | null): { lat: number | null; lng: number | null } {
  if (!address && !city) {
    return { lat: null, lng: null }
  }

  const addressLower = (address || '').toLowerCase()
  const cityLower = (city || '').toLowerCase()

  // Cek berdasarkan kota
  for (const [key, coords] of Object.entries(cityCoordinates)) {
    if (cityLower.includes(key) || addressLower.includes(key)) {
      return { lat: coords.lat, lng: coords.lng }
    }
  }

  // Jika tidak ditemukan, gunakan default
  return { lat: defaultCoords.lat, lng: defaultCoords.lng }
}

async function updateDeliveryCoordinates() {
  console.log('🚀 Memulai update koordinat pengiriman...\n')

  try {
    // Ambil semua deliveries yang belum memiliki koordinat
    const deliveries = await prisma.delivery.findMany({
      where: {
        OR: [
          { senderLatitude: null },
          { receiverLatitude: null }
        ]
      },
      select: {
        id: true,
        trackingCode: true,
        senderAddress: true,
        destinationAddress: true,
        destinationCity: true
      },
      take: 100 // Batasi jumlah update
    })

    console.log(`📦 Ditemukan ${deliveries.length} pengiriman yang perlu diupdate\n`)

    let updatedCount = 0

    for (const delivery of deliveries) {
      // Hitung koordinat untuk pengirim (menggunakan alamat pengirim atau kota tujuan)
      const senderCoords = getCoordinatesFromAddress(delivery.senderAddress, delivery.destinationCity)
      
      // Hitung koordinat untuk penerima (menggunakan alamat tujuan)
      const receiverCoords = getCoordinatesFromAddress(delivery.destinationAddress, delivery.destinationCity)

      // Update database
      await prisma.delivery.update({
        where: { id: delivery.id },
        data: {
          senderLatitude: senderCoords.lat,
          senderLongitude: senderCoords.lng,
          receiverLatitude: receiverCoords.lat,
          receiverLongitude: receiverCoords.lng,
        }
      })

      updatedCount++
      console.log(`✅ Updated: ${delivery.trackingCode}`)
      console.log(`   Sender: ${senderCoords.lat}, ${senderCoords.lng}`)
      console.log(`   Receiver: ${receiverCoords.lat}, ${receiverCoords.lng}\n`)
    }

    console.log(`\n✨ Selesai! ${updatedCount} pengiriman telah diupdate dengan koordinat GPS.`)

  } catch (error) {
    console.error('❌ Error saat mengupdate koordinat:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Jalankan script
updateDeliveryCoordinates()
