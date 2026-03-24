import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')

    // Get activities for specific user (for profile page)
    const where = userId ? { userId: parseInt(userId) } : {}

    const [activities, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.auditLog.count({ where })
    ])

    // Format activities for profile display - match ActivityLog interface
    const formattedActivities = activities.map(activity => {
      // Determine status based on action
      let status: 'success' | 'warning' | 'error' = 'success'
      const actionLower = activity.action.toLowerCase()
      if (actionLower.includes('delete') || actionLower.includes('failed') || actionLower.includes('error')) {
        status = 'error'
      } else if (actionLower.includes('update') || actionLower.includes('edit') || actionLower.includes('warning')) {
        status = 'warning'
      }

      return {
        id: activity.id,
        action: activity.action,
        details: activity.details || `${activity.entity} - ${activity.action}`,
        ipAddress: activity.ipAddress || '192.168.1.1', // Use database value or fallback
        device: activity.device || 'Desktop', // Use database value or fallback
        location: activity.location || 'Jakarta, Indonesia', // Use database value or fallback
        timestamp: activity.createdAt.toISOString(),
        status
      }
    })

    return NextResponse.json(formattedActivities)
  } catch (error) {
    console.error('Error fetching admin activities:', error)
    return NextResponse.json(
      { error: 'Failed to fetch activities' },
      { status: 500 }
    )
  }
}
