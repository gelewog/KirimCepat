import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Valid menu names
const VALID_MENUS = ['deliveries', 'customers', 'couriers', 'issues']

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id
    const body = await request.json()
    const { menu } = body

    // Validate menu
    if (!menu || !VALID_MENUS.includes(menu)) {
      return NextResponse.json({ 
        error: 'Invalid menu. Must be one of: ' + VALID_MENUS.join(', ') 
      }, { status: 400 })
    }

    // Create the last read timestamp
    const updatedBadge = await prisma.sidebarBadge.upsert({
      where: {
        menu_userId: {
          menu,
          userId
        }
      },
      update: {
        lastReadAt: new Date()
      },
      create: {
        menu,
        userId,
        lastReadAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      menu: updatedBadge.menu,
      last_read_at: updatedBadge.lastReadAt.toISOString()
    })
  } catch (error) {
    console.error('Update sidebar badge error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id
    const { searchParams } = new URL(request.url)
    const menu = searchParams.get('menu')

    if (menu) {
      // Get specific menu badge
      const badge = await prisma.sidebarBadge.findUnique({
        where: {
          menu_userId: {
            menu,
            userId
          }
        }
      })

      return NextResponse.json({
        menu,
        last_read_at: badge?.lastReadAt?.toISOString() || null
      })
    } else {
      // Get all badges for user
      const badges = await prisma.sidebarBadge.findMany({
        where: { userId }
      })

      const response = badges.map(badge => ({
        menu: badge.menu,
        last_read_at: badge.lastReadAt.toISOString()
      }))

      return NextResponse.json(response)
    }
  } catch (error) {
    console.error('Get sidebar badge error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
