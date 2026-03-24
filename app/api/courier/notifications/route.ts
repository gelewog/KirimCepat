import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function mapNotificationType(type: string): string {
  const typeMap: Record<string, string> = {
    'JOB': 'job',
    'DELIVERY': 'delivery',
    'PAYMENT': 'payment',
    'EARNINGS': 'earnings',
    'RATING': 'message',
    'SYSTEM': 'system',
    'GENERAL': 'system'
  };
  return typeMap[type] || 'system';
}

function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'Baru saja';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} menit yang lalu`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} jam yang lalu`;
  } else if (diffInSeconds < 172800) {
    return 'Kemarin';
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} hari yang lalu`;
  } else {
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}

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

    if (type && type !== 'all') {
      where.type = type.toUpperCase();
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

    const transformedNotifications = notifications.map(notif => ({
      id: notif.id.toString(),
      title: notif.title,
      message: notif.body,
      time: getRelativeTime(new Date(notif.createdAt)),
      read: notif.isRead,
      type: mapNotificationType(notif.type),
      data: notif.data ? JSON.parse(notif.data) : undefined
    }));

    return NextResponse.json({
      notifications: transformedNotifications,
      pagination: {
        total,
        unreadCount,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });
  } catch (error) {
    console.error('Error fetching courier notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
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

    const result = await prisma.pushNotification.updateMany({
      where: {
        id: { in: notificationIds.map((id: string) => parseInt(id)) },
        userId: session.user.id
      },
      data: updateData
    });

    return NextResponse.json({ updated: result.count });
  } catch (error) {
    console.error('Error updating courier notifications:', error);
    return NextResponse.json(
      { error: 'Failed to update notifications' },
      { status: 500 }
    );
  }
}
