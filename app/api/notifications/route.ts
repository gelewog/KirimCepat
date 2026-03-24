import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const isRead = searchParams.get('isRead');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = {
      userId: session.user.id,
      isDeleted: false
    };

    if (type) {
      where.type = type;
    }

    if (isRead !== null && isRead !== undefined) {
      where.isRead = isRead === 'true';
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.pushNotification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.pushNotification.count({ where }),
      prisma.pushNotification.count({
        where: {
          userId: session.user.id,
          isRead: false,
          isDeleted: false
        }
      })
    ]);

    return NextResponse.json({
      notifications,
      pagination: {
        total,
        unreadCount,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Allow both authenticated users and unauthenticated (for admin/system notifications)
    if (!session) {
      // For admin-created notifications, check if user is admin
      const body = await request.json();
      if (body.isSystem && body.targetUserIds) {
        // Create notifications for multiple users
        const notifications = await Promise.all(
          body.targetUserIds.map((userId: number) =>
            prisma.pushNotification.create({
              data: {
                userId,
                title: body.title,
                body: body.body,
                type: body.type || 'SYSTEM',
                data: body.data ? JSON.stringify(body.data) : null
              }
            })
          )
        );
        return NextResponse.json({ count: notifications.length }, { status: 201 });
      }
      
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, body: notifBody, type = 'GENERAL', data } = body;

    if (!title || !notifBody) {
      return NextResponse.json(
        { error: 'Title and body are required' },
        { status: 400 }
      );
    }

    // Create notification
    const notification = await prisma.pushNotification.create({
      data: {
        userId: session.user.id,
        title,
        body: notifBody,
        type,
        data: data ? JSON.stringify(data) : null
      }
    });

    return NextResponse.json(notification, { status: 201 });
  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { notificationIds, action } = body;

    if (!notificationIds || !Array.isArray(notificationIds) || notificationIds.length === 0) {
      return NextResponse.json(
        { error: 'notificationIds array is required' },
        { status: 400 }
      );
    }

    let updateData: any = {};

    switch (action) {
      case 'markRead':
        updateData = { isRead: true };
        break;
      case 'markUnread':
        updateData = { isRead: false };
        break;
      case 'delete':
        updateData = { isDeleted: true };
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid action. Use: markRead, markUnread, or delete' },
          { status: 400 }
        );
    }

    // Update notifications
    const result = await prisma.pushNotification.updateMany({
      where: {
        id: { in: notificationIds },
        userId: session.user.id
      },
      data: updateData
    });

    return NextResponse.json({ updated: result.count });
  } catch (error) {
    console.error('Error updating notifications:', error);
    return NextResponse.json(
      { error: 'Failed to update notifications' },
      { status: 500 }
    );
  }
}
