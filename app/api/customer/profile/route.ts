import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/customer/profile - Get customer profile
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find customer by email
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      // Return default profile data for new users
      return NextResponse.json({
        id: null,
        name: session.user.name || '',
        email: session.user.email || '',
        phone: '',
        address: '',
        city: '',
        province: '',
        postalCode: '',
        profilePhoto: null,
        dateOfBirth: null,
        gender: '',
        tier: 'BRONZE',
        points: 0,
        totalSpent: 0,
        isNewUser: true,
        message: 'Customer profile not found, using default values'
      })
    }

    // Get customer settings if exists
    const settings = await prisma.customerSettings.findUnique({
      where: { customerId: customer.id }
    })

    return NextResponse.json({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      province: customer.province,
      postalCode: customer.postalCode,
      profilePhoto: customer.profilePhoto,
      dateOfBirth: customer.dateOfBirth?.toISOString() || null,
      gender: customer.gender,
      tier: customer.tier,
      points: customer.points,
      totalSpent: customer.totalSpent,
      notificationSettings: settings ? {
        pushEnabled: settings.pushEnabled,
        emailEnabled: settings.emailEnabled,
        smsEnabled: settings.smsEnabled,
        quietModeStart: settings.quietModeStart,
        quietModeEnd: settings.quietModeEnd
      } : null,
      preferences: customer.preferences ? JSON.parse(customer.preferences) : null,
      createdAt: customer.createdAt.toISOString()
    })
  } catch (error) {
    console.error('Get customer profile error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/customer/profile - Update customer profile
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, phone, address, city, province, postalCode, dateOfBirth, gender, preferences } = body

    // Find customer by email
    let customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      // Create new customer profile
      customer = await prisma.customer.create({
        data: {
          name: name || session.user.name || 'Customer',
          email: session.user.email || '',
          phone: phone || '',
          address: address || null,
          city: city || null,
          province: province || null,
          postalCode: postalCode || null,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          gender: gender || null,
          preferences: preferences ? JSON.stringify(preferences) : null
        }
      })

      // Create default settings
      await prisma.customerSettings.create({
        data: {
          customerId: customer.id,
          darkMode: false,
          language: 'id',
          pushEnabled: true,
          emailEnabled: true,
          smsEnabled: false
        }
      })

      return NextResponse.json({
        message: 'Profile created successfully',
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone
        }
      }, { status: 201 })
    }

    // Update existing customer
    const updatedCustomer = await prisma.customer.update({
      where: { id: customer.id },
      data: {
        name: name || customer.name,
        phone: phone || customer.phone,
        address: address !== undefined ? address : customer.address,
        city: city !== undefined ? city : customer.city,
        province: province !== undefined ? province : customer.province,
        postalCode: postalCode !== undefined ? postalCode : customer.postalCode,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : customer.dateOfBirth,
        gender: gender !== undefined ? gender : customer.gender,
        preferences: preferences ? JSON.stringify(preferences) : customer.preferences
      }
    })

    return NextResponse.json({
      message: 'Profile updated successfully',
      customer: {
        id: updatedCustomer.id,
        name: updatedCustomer.name,
        email: updatedCustomer.email,
        phone: updatedCustomer.phone
      }
    })
  } catch (error) {
    console.error('Update customer profile error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
