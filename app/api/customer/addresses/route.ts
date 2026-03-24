import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/customer/addresses - Get customer's saved addresses
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find customer by email (more reliable than userId)
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    // Return empty addresses if customer not found (new user)
    if (!customer) {
      return NextResponse.json({
        addresses: [],
        isNewUser: true,
        message: 'Customer not found, using default values'
      })
    }

    // Get saved addresses
    const addresses = await prisma.customerAddress.findMany({
      where: { customerId: customer.id },
      orderBy: { isDefault: 'desc' }
    })

    return NextResponse.json({
      addresses: addresses.map(addr => ({
        id: addr.id,
        label: addr.label,
        name: addr.name,
        phone: addr.phone,
        address: addr.address,
        city: addr.city,
        province: addr.province,
        postalCode: addr.postalCode,
        isDefault: addr.isDefault,
        latitude: addr.latitude,
        longitude: addr.longitude,
        type: addr.label?.toLowerCase().includes('kantor') ? 'office' : 
              addr.label?.toLowerCase().includes('rumah') ? 'home' : 'other',
        createdAt: addr.createdAt.toISOString()
      }))
    })
  } catch (error) {
    console.error('Get addresses error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/customer/addresses - Save a new address
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { label, name, phone, address, city, province, postalCode, latitude, longitude, isDefault } = body

    if (!name || !phone || !address) {
      return NextResponse.json({ error: 'Nama, telepon, dan alamat wajib diisi' }, { status: 400 })
    }

    // Find customer by email
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    // If this is set as default, unset other defaults
    if (isDefault) {
      await prisma.customerAddress.updateMany({
        where: { customerId: customer.id, isDefault: true },
        data: { isDefault: false }
      })
    }

    // Create new address
    const newAddress = await prisma.customerAddress.create({
      data: {
        customerId: customer.id,
        label: label || 'Alamat Baru',
        name,
        phone,
        address,
        city: city || null,
        province: province || null,
        postalCode: postalCode || null,
        latitude: latitude || null,
        longitude: longitude || null,
        isDefault: isDefault || false
      }
    })

    return NextResponse.json({
      message: 'Alamat berhasil disimpan',
      address: {
        id: newAddress.id,
        label: newAddress.label,
        name: newAddress.name,
        phone: newAddress.phone,
        address: newAddress.address,
        city: newAddress.city,
        province: newAddress.province,
        postalCode: newAddress.postalCode,
        isDefault: newAddress.isDefault,
        latitude: newAddress.latitude,
        longitude: newAddress.longitude,
        type: newAddress.label?.toLowerCase().includes('kantor') ? 'office' : 
              newAddress.label?.toLowerCase().includes('rumah') ? 'home' : 'other',
        createdAt: newAddress.createdAt.toISOString()
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Save address error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/customer/addresses - Delete an address
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const addressId = searchParams.get('id')

    if (!addressId) {
      return NextResponse.json({ error: 'ID alamat wajib diisi' }, { status: 400 })
    }

    // Find customer by email
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    // Check if address belongs to customer
    const address = await prisma.customerAddress.findFirst({
      where: { id: parseInt(addressId), customerId: customer.id }
    })

    if (!address) {
      return NextResponse.json({ error: 'Alamat tidak ditemukan' }, { status: 404 })
    }

    // Delete address
    await prisma.customerAddress.delete({
      where: { id: parseInt(addressId) }
    })

    return NextResponse.json({
      message: 'Alamat berhasil dihapus'
    })
  } catch (error) {
    console.error('Delete address error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
