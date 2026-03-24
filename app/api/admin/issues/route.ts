import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logIssueCreate } from '@/lib/audit';

// Issue types enum
const ISSUE_TYPES = [
  'ACCIDENT',
  'TRAFFIC_JAM',
  'VEHICLE_ISSUE',
  'RECIPIENT_NOT_AVAILABLE',
  'PACKAGE_DAMAGED',
  'WEATHER_ISSUE',
  'ROAD_CLOSURE',
  'SECURITY_CONCERN',
  'ADDRESS_ISSUE',
  'DELAYED_PICKUP',
  'CUSTOMER_REQUEST',
  'ADDRESS_WRONG',
  'RECIPIENT_NOT_FOUND',
  'RECIPIENT_REFUSED',
  'DAMAGED',
  'LOST',
  'DELAYED',
  'WEATHER',
  'TRAFFIC',
  'VEHICLE_BREAKDOWN',
  'OTHER'
];

// Status types
const STATUS_TYPES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];

// Severity types
const SEVERITY_TYPES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

// GET - List all delivery issues with filtering
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const issueType = searchParams.get('issueType');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const where: any = {};

    if (status && STATUS_TYPES.includes(status)) {
      where.status = status;
    }

    if (issueType && ISSUE_TYPES.includes(issueType)) {
      where.issueType = issueType;
    }

    if (search) {
      where.OR = [
        {
          delivery: {
            trackingCode: { contains: search }
          }
        },
        {
          description: { contains: search }
        }
      ];
    }

    const [issues, total] = await Promise.all([
      prisma.deliveryIssue.findMany({
        where,
        include: {
          delivery: {
            select: {
              id: true,
              trackingCode: true,
              receiverName: true,
              destinationAddress: true,
              status: true
            }
          },
          reporter: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          resolver: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.deliveryIssue.count({ where })
    ]);

    // Transform issues to include new fields
    const transformedIssues = issues.map(issue => ({
      ...issue,
      severity: issue.severity || null,
      priority: issue.priority || null,
      additionalNotes: issue.additionalNotes || null,
      estimatedDelay: issue.estimatedDelay || null,
      reportedAt: issue.reportedAt || null,
      locationLat: issue.locationLat || null,
      locationLng: issue.locationLng || null,
      attachments: issue.attachments ? JSON.parse(issue.attachments) : null
    }));

    return NextResponse.json({
      issues: transformedIssues,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching issues:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    );
  }
}

// POST - Create new delivery issue
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { deliveryId, issueType, description, evidenceUrl } = body;

    if (!deliveryId || isNaN(parseInt(deliveryId))) {
      return NextResponse.json({ error: 'Invalid delivery ID' }, { status: 400 });
    }

    if (!issueType || !ISSUE_TYPES.includes(issueType)) {
      return NextResponse.json(
        { error: `Invalid issue type. Must be one of: ${ISSUE_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    if (!description || description.trim().length < 5) {
      return NextResponse.json(
        { error: 'Description must be at least 5 characters' },
        { status: 400 }
      );
    }

    // Verify delivery exists
    const delivery = await prisma.delivery.findUnique({
      where: { id: parseInt(deliveryId) }
    });

    if (!delivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
    }

    // Create issue
    const issue = await prisma.deliveryIssue.create({
      data: {
        deliveryId: parseInt(deliveryId),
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
        },
        reporter: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    // Log audit
    await logIssueCreate(session.user.id, issue.id, issueType);

    return NextResponse.json(issue, { status: 201 });
  } catch (error) {
    console.error('Error creating issue:', error);
    return NextResponse.json(
      { error: 'Failed to create issue' },
      { status: 500 }
    );
  }
}
