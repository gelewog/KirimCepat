import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logIssueUpdate, logIssueResolve, logIssueReject } from '@/lib/audit';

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

// GET - Get single delivery issue
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const issueId = parseInt(params.id);
    
    if (isNaN(issueId)) {
      return NextResponse.json({ error: 'Invalid issue ID' }, { status: 400 });
    }

    const issue = await prisma.deliveryIssue.findUnique({
      where: { id: issueId },
      include: {
        delivery: {
          select: {
            id: true,
            trackingCode: true,
            senderName: true,
            senderPhone: true,
            receiverName: true,
            receiverPhone: true,
            destinationAddress: true,
            destinationCity: true,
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
      }
    });

    if (!issue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    }

    // Transform issue to include new fields
    const transformedIssue = {
      ...issue,
      severity: issue.severity || null,
      priority: issue.priority || null,
      additionalNotes: issue.additionalNotes || null,
      estimatedDelay: issue.estimatedDelay || null,
      reportedAt: issue.reportedAt || null,
      locationLat: issue.locationLat || null,
      locationLng: issue.locationLng || null,
      attachments: issue.attachments ? JSON.parse(issue.attachments) : null
    };

    return NextResponse.json(transformedIssue);
  } catch (error) {
    console.error('Error fetching issue:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issue' },
      { status: 500 }
    );
  }
}

// PUT - Update delivery issue
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const issueId = parseInt(params.id);
    
    if (isNaN(issueId)) {
      return NextResponse.json({ error: 'Invalid issue ID' }, { status: 400 });
    }

    // Check if issue exists
    const existingIssue = await prisma.deliveryIssue.findUnique({
      where: { id: issueId }
    });

    if (!existingIssue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    }

    const body = await request.json();
    const { issueType, description, evidenceUrl, status, resolution } = body;

    // Validate issue type if provided
    if (issueType && !ISSUE_TYPES.includes(issueType)) {
      return NextResponse.json(
        { error: `Invalid issue type. Must be one of: ${ISSUE_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate status if provided
    if (status && !STATUS_TYPES.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${STATUS_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    // Build update data
    const updateData: any = {};

    if (issueType) updateData.issueType = issueType;
    if (description) updateData.description = description.trim();
    if (evidenceUrl !== undefined) updateData.evidenceUrl = evidenceUrl;
    if (status) {
      updateData.status = status;
      // If resolving, set resolvedBy and resolvedAt
      if (status === 'RESOLVED' || status === 'REJECTED') {
        updateData.resolvedBy = session.user.id;
        updateData.resolvedAt = new Date();
        if (resolution) updateData.resolution = resolution.trim();
      }
    }

    const issue = await prisma.deliveryIssue.update({
      where: { id: issueId },
      data: updateData,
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
        },
        resolver: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    // Log audit based on status change
    if (status === 'RESOLVED') {
      await logIssueResolve(session.user.id, issueId)
    } else if (status === 'REJECTED') {
      await logIssueReject(session.user.id, issueId, resolution)
    } else if (status) {
      await logIssueUpdate(session.user.id, issueId, status)
    }

    return NextResponse.json(issue);
  } catch (error) {
    console.error('Error updating issue:', error);
    return NextResponse.json(
      { error: 'Failed to update issue' },
      { status: 500 }
    );
  }
}

// DELETE - Delete delivery issue
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const issueId = parseInt(params.id);
    
    if (isNaN(issueId)) {
      return NextResponse.json({ error: 'Invalid issue ID' }, { status: 400 });
    }

    // Check if issue exists
    const existingIssue = await prisma.deliveryIssue.findUnique({
      where: { id: issueId }
    });

    if (!existingIssue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    }

    await prisma.deliveryIssue.delete({
      where: { id: issueId }
    });

    return NextResponse.json({ message: 'Issue deleted successfully' });
  } catch (error) {
    console.error('Error deleting issue:', error);
    return NextResponse.json(
      { error: 'Failed to delete issue' },
      { status: 500 }
    );
  }
}
