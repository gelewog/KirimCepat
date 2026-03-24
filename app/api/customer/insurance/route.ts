import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/customer/insurance - Get all active insurance options
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch all active insurance options from database
    const options = await prisma.insuranceOption.findMany({
      where: { isActive: true },
      orderBy: { id: 'asc' }
    })

    // If no options in database, return default options
    if (options.length === 0) {
      return NextResponse.json({
        success: true,
        options: [
          {
            id: 1,
            name: 'Asuransi Dasar',
            description: 'Perlindungan dasar untuk paket Anda dengan cover kehilangan dan kerusakan.',
            coverageType: 'BASIC',
            basePremium: 1,
            minCoverage: 0,
            maxCoverage: 500000,
            maxClaimAmount: 250000
          },
          {
            id: 2,
            name: 'Asuransi Premium',
            description: 'Perlindungan lebih lengkap dengan cover kehilangan, kerusakan, dan keterlambatan.',
            coverageType: 'PREMIUM',
            basePremium: 2,
            minCoverage: 500001,
            maxCoverage: 5000000,
            maxClaimAmount: 2500000
          },
          {
            id: 3,
            name: 'Asuransi Komprehensif',
            description: 'Perlindungan maksimum untuk paket bernilai tinggi dengan klaim mudah.',
            coverageType: 'COMPREHENSIVE',
            basePremium: 3,
            minCoverage: 5000001,
            maxCoverage: 10000000,
            maxClaimAmount: 5000000
          }
        ],
        source: 'default'
      })
    }

    return NextResponse.json({
      success: true,
      options: options.map(opt => ({
        id: opt.id,
        name: opt.name,
        description: opt.description,
        coverageType: opt.coverageType,
        basePremium: opt.basePremium,
        minCoverage: opt.minCoverage,
        maxCoverage: opt.maxCoverage,
        maxClaimAmount: opt.maxClaimAmount
      })),
      source: 'database'
    })
  } catch (error) {
    console.error('Get insurance options error:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch insurance options',
      details: process.env.NODE_ENV === 'development' ? String(error) : undefined
    }, { status: 500 })
  }
}

// POST /api/customer/insurance - Calculate premium for selected insurance
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { insuranceId, packageValue } = body

    // Validate input
    if (!insuranceId || !packageValue) {
      return NextResponse.json({
        error: 'Insurance ID and package value are required'
      }, { status: 400 })
    }

    if (packageValue <= 0) {
      return NextResponse.json({
        error: 'Package value must be greater than 0'
      }, { status: 400 })
    }

    // Fetch the insurance option
    const insuranceOption = await prisma.insuranceOption.findUnique({
      where: { id: insuranceId }
    })

    if (!insuranceOption || !insuranceOption.isActive) {
      return NextResponse.json({
        error: 'Insurance option not found or inactive'
      }, { status: 404 })
    }

    // Validate package value is within coverage range
    if (packageValue < insuranceOption.minCoverage || packageValue > insuranceOption.maxCoverage) {
      return NextResponse.json({
        error: `Package value must be between Rp ${insuranceOption.minCoverage.toLocaleString()} and Rp ${insuranceOption.maxCoverage.toLocaleString()}`,
        validRange: {
          min: insuranceOption.minCoverage,
          max: insuranceOption.maxCoverage
        }
      }, { status: 400 })
    }

    // Calculate premium
    const premium = (packageValue * insuranceOption.basePremium) / 100

    return NextResponse.json({
      success: true,
      calculation: {
        insuranceId: insuranceOption.id,
        insuranceName: insuranceOption.name,
        coverageType: insuranceOption.coverageType,
        packageValue: packageValue,
        premiumRate: insuranceOption.basePremium,
        premium: premium,
        maxClaimAmount: Math.min(insuranceOption.maxClaimAmount, packageValue),
        calculatedAt: new Date().toISOString()
      }
    })
  } catch (error) {
    console.error('Calculate premium error:', error)
    return NextResponse.json({ 
      error: 'Failed to calculate premium',
      details: process.env.NODE_ENV === 'development' ? String(error) : undefined
    }, { status: 500 })
  }
}
