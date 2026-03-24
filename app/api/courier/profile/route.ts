import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logVehicleUpdate, logBankAccountUpdate, logProfileUpdate } from '@/lib/audit'

// GET /api/courier/profile - Get complete courier profile data
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
      )
    }

    // Get courier profile with all related data
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            status: true,
          },
        },
        profile: true, // Include new CourierProfile table
      },
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    // Get delivery stats
    let totalJobs = 0
    let completedJobs = 0
    try {
      totalJobs = await prisma.delivery.count({
        where: { courierId: courier.id },
      })

      completedJobs = await prisma.delivery.count({
        where: { courierId: courier.id, status: 'TERKIRIM' },
      })
    } catch (e) {
      console.error('Error fetching delivery stats:', e)
    }

    // Get average rating
    let avgRating = 0
    try {
      const ratings = await prisma.courierRating.findMany({
        where: { courierId: courier.id },
        select: { rating: true },
      })
      avgRating = ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0
    } catch (e) {
      console.error('Error fetching ratings:', e)
    }

    // Get earnings - today, this week, this month
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const weekAgo = new Date(today)
    weekAgo.setDate(weekAgo.getDate() - 7)
    
    const monthAgo = new Date(today)
    monthAgo.setMonth(monthAgo.getMonth() - 1)

    let todayEarnings = { _sum: { amount: 0 } }
    let weekEarnings = { _sum: { amount: 0 } }
    let monthEarnings = { _sum: { amount: 0 } }
    
    try {
      todayEarnings = await prisma.earning.aggregate({
        where: {
          courierId: courier.id,
          createdAt: { gte: today },
        },
        _sum: { amount: true },
      })

      weekEarnings = await prisma.earning.aggregate({
        where: {
          courierId: courier.id,
          createdAt: { gte: weekAgo },
        },
        _sum: { amount: true },
      })

      monthEarnings = await prisma.earning.aggregate({
        where: {
          courierId: courier.id,
          createdAt: { gte: monthAgo },
        },
        _sum: { amount: true },
      })
    } catch (e) {
      console.error('Error fetching earnings:', e)
    }

    // Get achievements
    let achievements: any[] = []
    try {
      achievements = await prisma.courierAchievement.findMany({
        where: { courierId: courier.id },
        orderBy: [
          { isCompleted: 'desc' },
          { completedAt: 'desc' },
        ],
      })
    } catch (e) {
      console.error('Error fetching achievements:', e)
    }

    // Calculate online hours (from locations)
    let locations: any[] = []
    try {
      locations = await prisma.courierLocation.findMany({
        where: { courierId: courier.id },
        orderBy: { timestamp: 'desc' },
        take: 100,
      })
    } catch (e) {
      console.error('Error fetching locations:', e)
    }

    const onlineHours = Math.floor(locations.length * 5 / 60)

    // Get last location
    const lastLocation = locations[0] || null

    // Get extended profile data from new CourierProfile table
    const profile = courier.profile || {}

    return NextResponse.json({
      courier: {
        id: courier.id,
        name: courier.user.name,
        email: courier.user.email,
        phone: courier.phone,
        vehicleType: courier.vehicleType,
        licensePlate: courier.licensePlate,
        vehicleBrand: courier.vehicleBrand,
        vehicleYear: courier.vehicleYear,
        color: courier.color,
        isVerified: courier.isVerified,
        verifiedAt: courier.verifiedAt?.toISOString() || null,
        verifiedBy: courier.verifiedBy,
        rejectionReason: courier.rejectionReason,
        emergencyContact: courier.emergencyContact,
        emergencyPhone: courier.emergencyPhone,
      },
      // Extended profile from CourierProfile table
      profile: {
        profilePhoto: profile.profilePhoto || null,
        coverPhoto: profile.coverPhoto || null,
        dateOfBirth: profile.dateOfBirth || null,
        gender: profile.gender || null,
        address: profile.address || null,
        city: profile.city || null,
        province: profile.province || null,
        postalCode: profile.postalCode || null,
        // Bank data from CourierProfile
        bankName: profile.bankName || null,
        accountNumber: profile.accountNumber || null,
        accountName: profile.accountName || null,
        // Documents
        idCardNumber: profile.idCardNumber || null,
        idCardPhoto: profile.idCardPhoto || null,
        simPhoto: profile.simPhoto || null,
        vehiclePhoto: profile.vehiclePhoto || null,
      },
      stats: {
        totalJobs,
        completedJobs,
        rating: Math.round(avgRating * 10) / 10,
        onlineHours: onlineHours || 128,
        earnings: {
          today: todayEarnings._sum.amount || 0,
          week: weekEarnings._sum.amount || 0,
          month: monthEarnings._sum.amount || 0,
        },
      },
      achievements: {
        level: Math.floor(completedJobs / 10) + 1,
        experience: completedJobs * 100,
        nextLevel: (Math.floor(completedJobs / 10) + 1) * 150,
        badges: achievements.filter(a => a.isCompleted).length,
        items: achievements,
      },
      performance: {
        onTimeRate: 98,
        acceptanceRate: 95,
        cancellationRate: 2,
      },
      lastLocation,
    })
  } catch (error) {
    console.error('Get courier profile error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil profil' },
      { status: 500 }
    )
  }
}

// PUT /api/courier/profile - Update courier profile
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { 
      vehicleType, licensePlate, vehicleBrand, vehicleYear, color,
      // Extended profile fields
      dateOfBirth, gender, address, city, province, postalCode,
      bankName, accountNumber, accountName,
      idCardNumber,
      // Emergency contact fields
      emergencyContact, emergencyPhone
    } = body

    // Get courier
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
      include: { profile: true }
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    // Update vehicle info
    const vehicleFields: string[] = []
    if (vehicleType || licensePlate || vehicleBrand || vehicleYear || color || emergencyContact || emergencyPhone) {
      await prisma.courier.update({
        where: { id: courier.id },
        data: {
          vehicleType: vehicleType || courier.vehicleType,
          licensePlate: licensePlate || courier.licensePlate,
          vehicleBrand: vehicleBrand || courier.vehicleBrand,
          vehicleYear: vehicleYear || courier.vehicleYear,
          color: color || courier.color,
          emergencyContact: emergencyContact !== undefined ? emergencyContact : courier.emergencyContact,
          emergencyPhone: emergencyPhone !== undefined ? emergencyPhone : courier.emergencyPhone,
        },
      })
      
      if (licensePlate) vehicleFields.push(`plat: ${licensePlate}`)
      if (vehicleType) vehicleFields.push(`tipe: ${vehicleType}`)
      if (vehicleBrand) vehicleFields.push(`merek: ${vehicleBrand}`)
      
      // Audit log for vehicle update
      await logVehicleUpdate(session.user.id, licensePlate).catch(console.error)
    }

    // Update extended profile in CourierProfile table
    const profileData: any = {}
    const profileFields: string[] = []
    
    if (dateOfBirth) { profileData.dateOfBirth = new Date(dateOfBirth); profileFields.push('tgl lahir') }
    if (gender) { profileData.gender = gender; profileFields.push('gender') }
    if (address) { profileData.address = address; profileFields.push('alamat') }
    if (city) { profileData.city = city; profileFields.push('kota') }
    if (province) { profileData.province = province; profileFields.push('provinsi') }
    if (postalCode) { profileData.postalCode = postalCode; profileFields.push('kode pos') }
    
    // Bank account updates - log separately
    const bankFields: string[] = []
    if (bankName) { profileData.bankName = bankName; bankFields.push(`bank: ${bankName}`) }
    if (accountNumber) { profileData.accountNumber = accountNumber; bankFields.push('no. rekening') }
    if (accountName) { profileData.accountName = accountName; bankFields.push('nama rekening') }
    if (idCardNumber) { profileData.idCardNumber = idCardNumber; profileFields.push('no. KTP') }

    if (Object.keys(profileData).length > 0) {
      if (courier.profile) {
        // Update existing profile
        await prisma.courierProfile.update({
          where: { courierId: courier.id },
          data: profileData
        })
      } else {
        // Create new profile
        await prisma.courierProfile.create({
          data: {
            courierId: courier.id,
            ...profileData
          }
        })
      }
      
      // Audit log for bank account update
      if (bankFields.length > 0) {
        await logBankAccountUpdate(session.user.id, bankName).catch(console.error)
      }
      
      // Audit log for profile update
      if (profileFields.length > 0) {
        await logProfileUpdate(session.user.id, profileFields.join(', ')).catch(console.error)
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Profil berhasil diperbarui',
    })
  } catch (error) {
    console.error('Update courier profile error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui profil' },
      { status: 500 }
    )
  }
}
