import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logBackupCreate, logBackupRestore } from '@/lib/audit'

// GET - Export all data as JSON (Backup)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all data from database
    const [users, couriers, deliveries, customers, itemTypes, systemConfigs] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          // Exclude password for security
        }
      }),
      prisma.courier.findMany({
        include: {
          user: {
            select: {
              name: true,
              email: true,
            }
          }
        }
      }),
      prisma.delivery.findMany({
        include: {
          courier: {
            include: {
              user: true
            }
          },
          customer: true,
          address: true,
          package: true,
          service: true,
          schedule: true,
          promo: true,
          note: true,
          logs: true,
          proofOfDelivery: true,
          earning: true,
          rating: true,
          issues: true,
          favoritedBy: true,
          promotionRedemptions: true,
          photos: true,
        }
      }),
      prisma.customer.findMany(),
      prisma.itemType.findMany(),
      prisma.systemConfig.findMany(),
    ])

    // Create backup object
    const backup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      exportedBy: session.user.email,
      data: {
        users,
        couriers,
        deliveries,
        customers,
        itemTypes,
        systemConfigs,
      }
    }

    // Generate filename for audit
    const filename = `backup-${new Date().toISOString().split('T')[0]}.json`
    const recordCount = users.length + couriers.length + deliveries.length + customers.length
    
    // Log audit
    await logBackupCreate(session.user.id, filename, recordCount)

    return NextResponse.json(backup)

  } catch (error) {
    console.error('Error creating backup:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Import data from JSON (Restore)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { data, mode } = body // mode: 'merge' or 'replace'

    if (!data) {
      return NextResponse.json(
        { error: 'No data provided' },
        { status: 400 }
      )
    }

    // Validate backup version
    if (!data.version) {
      return NextResponse.json(
        { error: 'Invalid backup file' },
        { status: 400 }
      )
    }

    // Perform import based on mode
    if (mode === 'replace') {
      // Replace all data - USE WITH CAUTION
      await prisma.$transaction([
        prisma.proofOfDelivery.deleteMany(),
        prisma.deliveryLog.deleteMany(),
        prisma.delivery.deleteMany(),
        prisma.courier.deleteMany(),
        prisma.user.deleteMany(),
        prisma.customer.deleteMany(),
        prisma.itemType.deleteMany(),
        prisma.systemConfig.deleteMany(),
      ])
    }

    // Import users (excluding passwords)
    if (data.data?.users?.length > 0) {
      for (const user of data.data.users) {
        await prisma.user.upsert({
          where: { email: user.email },
          update: {
            name: user.name,
            role: user.role,
            status: user.status,
          },
          create: {
            name: user.name,
            email: user.email,
            password: '$2a$10$placeholder', // Password placeholder
            role: user.role,
            status: user.status,
          }
        })
      }
    }

    // Import customers
    if (data.data?.customers?.length > 0) {
      for (const customer of data.data.customers) {
        await prisma.customer.upsert({
          where: { id: customer.id },
          update: {
            name: customer.name,
            phone: customer.phone,
            email: customer.email,
            address: customer.address,
            notes: customer.notes,
          },
          create: {
            name: customer.name,
            phone: customer.phone,
            email: customer.email,
            address: customer.address,
            notes: customer.notes,
          }
        })
      }
    }

    // Import item types
    if (data.data?.itemTypes?.length > 0) {
      for (const itemType of data.data.itemTypes) {
        await prisma.itemType.upsert({
          where: { name: itemType.name },
          update: {
            description: itemType.description,
            isActive: itemType.isActive,
          },
          create: {
            name: itemType.name,
            description: itemType.description,
            isActive: itemType.isActive,
          }
        })
      }
    }

    // Import system configs
    if (data.data?.systemConfigs?.length > 0) {
      for (const config of data.data.systemConfigs) {
        await prisma.systemConfig.upsert({
          where: { key: config.key },
          update: {
            value: config.value,
            category: config.category,
            isPublic: config.isPublic,
          },
          create: {
            key: config.key,
            value: config.value,
            category: config.category,
            isPublic: config.isPublic,
          }
        })
      }
    }

    // Log audit - before returning
    await logBackupRestore(session.user.id, 'restored-backup.json')

    return NextResponse.json({
      success: true,
      message: 'Backup restored successfully',
    })

  } catch (error) {
    console.error('Error restoring backup:', error)
    return NextResponse.json(
      { error: 'Failed to restore backup' },
      { status: 500 }
    )
  }
}
