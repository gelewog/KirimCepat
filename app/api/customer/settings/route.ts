import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/customer/settings - Get customer settings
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
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    // Get customer settings if exists
    let settings = await prisma.customerSettings.findUnique({
      where: { customerId: customer.id }
    })

    // Create default settings if not exists
    if (!settings) {
      settings = await prisma.customerSettings.create({
        data: {
          customerId: customer.id,
          darkMode: false,
          language: 'id',
          pushEnabled: true,
          emailEnabled: true,
          smsEnabled: false
        }
      })
    }

    return NextResponse.json({
      settings: {
        darkMode: settings.darkMode,
        language: settings.language,
        pushEnabled: settings.pushEnabled,
        emailEnabled: settings.emailEnabled,
        smsEnabled: settings.smsEnabled,
        quietModeStart: settings.quietModeStart,
        quietModeEnd: settings.quietModeEnd
      }
    })
  } catch (error) {
    console.error('Get customer settings error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/customer/settings - Update customer settings
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { darkMode, language, pushEnabled, emailEnabled, smsEnabled, quietModeStart, quietModeEnd } = body

    // Find customer by email
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    // Check if settings exist
    const existingSettings = await prisma.customerSettings.findUnique({
      where: { customerId: customer.id }
    })

    let settings
    if (existingSettings) {
      // Update existing settings
      settings = await prisma.customerSettings.update({
        where: { customerId: customer.id },
        data: {
          ...(darkMode !== undefined && { darkMode }),
          ...(language !== undefined && { language }),
          ...(pushEnabled !== undefined && { pushEnabled }),
          ...(emailEnabled !== undefined && { emailEnabled }),
          ...(smsEnabled !== undefined && { smsEnabled }),
          ...(quietModeStart !== undefined && { quietModeStart }),
          ...(quietModeEnd !== undefined && { quietModeEnd })
        }
      })
    } else {
      // Create new settings
      settings = await prisma.customerSettings.create({
        data: {
          customerId: customer.id,
          darkMode: darkMode ?? false,
          language: language ?? 'id',
          pushEnabled: pushEnabled ?? true,
          emailEnabled: emailEnabled ?? true,
          smsEnabled: smsEnabled ?? false,
          quietModeStart: quietModeStart ?? null,
          quietModeEnd: quietModeEnd ?? null
        }
      })
    }

    return NextResponse.json({
      message: 'Settings updated successfully',
      settings: {
        darkMode: settings.darkMode,
        language: settings.language,
        pushEnabled: settings.pushEnabled,
        emailEnabled: settings.emailEnabled,
        smsEnabled: settings.smsEnabled,
        quietModeStart: settings.quietModeStart,
        quietModeEnd: settings.quietModeEnd
      }
    })
  } catch (error) {
    console.error('Update customer settings error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
