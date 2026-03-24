import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function POST(
  request: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const deliveryId = parseInt(id);
    
    if (isNaN(deliveryId)) {
      return NextResponse.json({ error: 'Invalid delivery ID' }, { status: 400 });
    }

    const body = await request.json();
    const { rating, note } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Get delivery to find courier
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: { courier: true }
    });

    if (!delivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
    }

    if (!delivery.courierId) {
      return NextResponse.json(
        { error: 'Delivery has no assigned courier' },
        { status: 400 }
      );
    }

    // Check if rating already exists
    const existingRating = await prisma.courierRating.findUnique({
      where: { deliveryId }
    });

    if (existingRating) {
      return NextResponse.json(
        { error: 'Rating already submitted for this delivery' },
        { status: 400 }
      );
    }

    // Create rating
    const courierRating = await prisma.courierRating.create({
      data: {
        deliveryId,
        courierId: delivery.courierId,
        rating,
        note: note || null
      }
    });

    // Update courier's average rating (for future implementation)
    const allRatings = await prisma.courierRating.findMany({
      where: { courierId: delivery.courierId }
    });

    const avgRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;

    // Create notification for courier
    await prisma.pushNotification.create({
      data: {
        userId: delivery.courier!.userId,
        title: '⭐ New Rating Received!',
        body: `Anda mendapat rating ${rating} bintang${note ? `: "${note}"` : ''}`,
        type: 'GENERAL',
        data: JSON.stringify({ rating, deliveryId })
      }
    });

    return NextResponse.json({
      rating: courierRating,
      courierAverageRating: avgRating
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating rating:', error);
    return NextResponse.json(
      { error: 'Failed to create rating' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: Request,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const deliveryId = parseInt(id);
    
    if (isNaN(deliveryId)) {
      return NextResponse.json({ error: 'Invalid delivery ID' }, { status: 400 });
    }

    const rating = await prisma.courierRating.findUnique({
      where: { deliveryId }
    });

    if (!rating) {
      return NextResponse.json({ error: 'Rating not found' }, { status: 404 });
    }

    return NextResponse.json(rating);
  } catch (error) {
    console.error('Error fetching rating:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rating' },
      { status: 500 }
    );
  }
}
