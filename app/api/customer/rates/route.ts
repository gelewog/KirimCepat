import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    // Get customer (optional - for future use if we want to track user's rate history)
    let customer = null
    try {
      const session = await getServerSession(authOptions)
      if (session?.user?.email) {
        customer = await prisma.customer.findFirst({
          where: { email: session.user.email }
        })
      }
    } catch (e) {
      // Session not available - continue without customer
    }

    const { searchParams } = new URL(request.url)
    const origin = searchParams.get('origin') || ''
    const destination = searchParams.get('destination') || ''
    const weight = parseFloat(searchParams.get('weight') || '1')
    
    // Get coordinates and distance from request
    const originLat = searchParams.get('originLat') ? parseFloat(searchParams.get('originLat')!) : null
    const originLng = searchParams.get('originLng') ? parseFloat(searchParams.get('originLng')!) : null
    const destLat = searchParams.get('destLat') ? parseFloat(searchParams.get('destLat')!) : null
    const destLng = searchParams.get('destLng') ? parseFloat(searchParams.get('destLng')!) : null
    const distanceParam = searchParams.get('distance') ? parseFloat(searchParams.get('distance')!) : null

    // Sanitize input - trim whitespace
    const sanitizedOrigin = origin.trim()
    const sanitizedDestination = destination.trim()

    // Validate input
    if (!sanitizedOrigin || !sanitizedDestination) {
      return NextResponse.json({ 
        rates: [],
        origin: sanitizedOrigin,
        destination: sanitizedDestination,
        weight,
        message: 'Masukkan kota asal dan tujuan'
      })
    }

    // Check if origin and destination are the same (case-insensitive)
    if (sanitizedOrigin.toLowerCase() === sanitizedDestination.toLowerCase()) {
      return NextResponse.json({ 
        rates: [],
        origin: sanitizedOrigin,
        destination: sanitizedDestination,
        weight,
        message: 'Kota asal dan tujuan tidak boleh sama'
      })
    }

    // Try to find exact match
    const rates = await prisma.deliveryRate.findMany({
      where: {
        OR: [
          { originCity: { contains: sanitizedOrigin } },
          { originCity: { equals: sanitizedOrigin } }
        ],
        AND: {
          OR: [
            { destinationCity: { contains: sanitizedDestination } },
            { destinationCity: { equals: sanitizedDestination } }
          ]
        },
        isActive: true
      },
      orderBy: { basePrice: 'asc' }
    })

    // NO FALLBACK - return empty array if no rates found
    if (rates.length === 0) {
      return NextResponse.json({ 
        rates: [],
        origin: sanitizedOrigin,
        destination: sanitizedDestination,
        weight,
        distance: distanceParam,
        message: 'Tarif belum tersedia untuk route ini'
      })
    }

    // Calculate prices with distance and weight
    const ratesWithPrice = rates.map(rate => {
      const basePrice = rate.basePrice
      const weightPrice = rate.pricePerKg * weight
      
      // Calculate distance price if pricePerKm exists and distance is available
      let distancePrice = 0
      if (rate.pricePerKm && distanceParam) {
        distancePrice = rate.pricePerKm * distanceParam
      }
      
      const totalPrice = basePrice + weightPrice + distancePrice
      
      return {
        ...rate,
        calculatedPrice: totalPrice,
        distance: distanceParam || 0
      }
    })

    return NextResponse.json({ 
      rates: ratesWithPrice,
      origin: sanitizedOrigin,
      destination: sanitizedDestination,
      weight,
      distance: distanceParam,
      originCoords: originLat && originLng ? { lat: originLat, lng: originLng } : undefined,
      destinationCoords: destLat && destLng ? { lat: destLat, lng: destLng } : undefined
    })
  } catch (error) {
    console.error('Error fetching rates:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { originCity, destinationCity, serviceType, basePrice, pricePerKg, pricePerKm, estimatedDays } = body

    // Validate required fields
    if (!originCity || !destinationCity || !serviceType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if rate already exists
    const existingRate = await prisma.deliveryRate.findFirst({
      where: {
        originCity: { equals: originCity },
        destinationCity: { equals: destinationCity },
        serviceType
      }
    })

    if (existingRate) {
      // Update existing rate
      const updatedRate = await prisma.deliveryRate.update({
        where: { id: existingRate.id },
        data: {
          basePrice: basePrice || existingRate.basePrice,
          pricePerKg: pricePerKg || existingRate.pricePerKg,
          pricePerKm: pricePerKm || existingRate.pricePerKm,
          estimatedDays: estimatedDays || existingRate.estimatedDays
        }
      })
      return NextResponse.json({ rate: updatedRate })
    }

    // Create new rate
    const newRate = await prisma.deliveryRate.create({
      data: {
        originCity,
        destinationCity,
        serviceType,
        basePrice: basePrice || 10000,
        pricePerKg: pricePerKg || 2000,
        pricePerKm: pricePerKm || 0, // Default no distance-based pricing
        estimatedDays: estimatedDays || 3,
        isActive: true
      }
    })

    return NextResponse.json({ rate: newRate }, { status: 201 })
  } catch (error) {
    console.error('Error creating rate:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
