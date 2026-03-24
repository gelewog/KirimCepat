import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notifyAdmins } from '@/lib/notifications';

// Issue types enum
const ISSUE_TYPES = [
  'ADDRESS_WRONG',
  'RECIPIENT_NOT_FOUND',
  'RECIPIENT_REFUSED',
  'DAMAGED',
  'LOST',
  'WEATHER',
  'TRAFFIC',
  'VEHICLE_BREAKDOWN',
  'OTHER'
];

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (session.user.role !== 'COURIER' && session.user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const deliveryId = parseInt(params.id);
    
    if (isNaN(deliveryId)) {
      return NextResponse.json({ error: 'Invalid delivery ID' }, { status: 400 });
    }

    const body = await request.json();
    const { issueType, description, evidenceUrl } = body;

    if (!issueType || !ISSUE_TYPES.includes(issueType)) {
      return NextResponse.json(
        { error: `Invalid issue type. Must be one of: ${ISSUE_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    if (!description || description.trim().length < 10) {
      return NextResponse.json(
        { error: 'Description must be at least 10 characters' },
        { status: 400 }
      );
    }

    // Verify delivery exists
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId }
    });

    if (!delivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
    }

    // Create issue
    const issue = await prisma.deliveryIssue.create({
      data: {
        deliveryId,
        reporterId: session.user.id,
        issueType,
        description: description.trim(),
        evidenceUrl: evidenceUrl || null,
        status: 'OPEN'
      },
      include: {
        delivery: {
          select: {
            trackingCode: true,
            receiverName: true,
            destinationAddress: true
          }
        }
      }
    });

    // Create notification for admin
    await notifyAdmins(
      '⚠️ Delivery Issue Reported',
      `Issue "${issueType}" reported for delivery ${delivery.trackingCode}: ${description.substring(0, 50)}...`,
      'SYSTEM',
      { deliveryId: deliveryId.toString(), issueType }
    ).catch(console.error);

    return NextResponse.json(issue, { status: 201 });
  } catch (error) {
    console.error('Error creating issue:', error);
    return NextResponse.json(
      { error: 'Failed to create issue' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const deliveryId = parseInt(params.id);
    
    if (isNaN(deliveryId)) {
      return NextResponse.json({ error: 'Invalid delivery ID' }, { status: 400 });
    }

    const issues = await prisma.deliveryIssue.findMany({
      where: { deliveryId },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(issues);
  } catch (error) {
    console.error('Error fetching issues:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    );
  }
}
