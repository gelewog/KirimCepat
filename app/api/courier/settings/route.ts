import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logSettingsUpdate } from '@/lib/audit'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user then courier by user relation
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const courier = await prisma.courier.findFirst({
      where: { userId: user.id }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 })
    }

    // Get settings from new CourierSettings table
    let settings = await prisma.courierSettings.findUnique({
      where: { courierId: courier.id }
    })

    // If no settings exist, create default settings
    if (!settings) {
      settings = await prisma.courierSettings.create({
        data: {
          courierId: courier.id,
          notifications: true,
          language: 'id',
          darkMode: false
        }
      })
    }

    return NextResponse.json({
      notifications: settings.notifications,
      language: settings.language,
      darkMode: settings.darkMode
    })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user then courier by user relation
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const courier = await prisma.courier.findFirst({
      where: { userId: user.id }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 })
    }

    const body = await request.json()
    const { notifications, language, darkMode } = body

    // Upsert settings in new CourierSettings table
    const settings = await prisma.courierSettings.upsert({
      where: { courierId: courier.id },
      update: {
        ...(notifications !== undefined && { notifications }),
        ...(language !== undefined && { language }),
        ...(darkMode !== undefined && { darkMode })
      },
      create: {
        courierId: courier.id,
        notifications: notifications ?? true,
        language: language ?? 'id',
        darkMode: darkMode ?? false
      }
    })

    // Audit log for settings update
    const updatedSettings: string[] = []
    if (notifications !== undefined) updatedSettings.push('notifications')
    if (language !== undefined) updatedSettings.push('language')
    if (darkMode !== undefined) updatedSettings.push('darkMode')
    
    if (updatedSettings.length > 0) {
      await logSettingsUpdate(user.id, updatedSettings.join(', ')).catch(console.error)
    }

    return NextResponse.json({ 
      success: true,
      notifications: settings.notifications,
      language: settings.language,
      darkMode: settings.darkMode
    })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
