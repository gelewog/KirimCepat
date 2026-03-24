import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { deliveryId, amount, baseFee = 0, distanceFee = 0, bonus = 0, period = 'DAILY' } = body;

    if (!deliveryId || !amount) {
      return NextResponse.json(
        { error: 'deliveryId and amount are required' },
        { status: 400 }
      );
    }

    // Get courier ID from user ID
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id }
    });

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 });
    }

    // Create earning record
    const earning = await prisma.earning.create({
      data: {
        courierId: courier.id,
        deliveryId,
        amount,
        baseFee,
        distanceFee,
        bonus,
        period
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

    return NextResponse.json(earning, { status: 201 });
  } catch (error) {
    console.error('Error creating earning:', error);
    return NextResponse.json(
      { error: 'Failed to create earning' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'DAILY';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Get courier ID from user ID
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id }
    });

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 });
    }

    const where: any = {
      courierId: courier.id,
      period
    };

    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    const earnings = await prisma.earning.findMany({
      where,
      include: {
        delivery: {
          select: {
            trackingCode: true,
            receiverName: true,
            destinationAddress: true,
            status: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Calculate totals
    const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);
    const totalBaseFee = earnings.reduce((sum, e) => sum + e.baseFee, 0);
    const totalDistanceFee = earnings.reduce((sum, e) => sum + e.distanceFee, 0);
    const totalBonus = earnings.reduce((sum, e) => sum + e.bonus, 0);

    // Get unpaid earnings
    const unpaidEarnings = await prisma.earning.findMany({
      where: {
        courierId: courier.id,
        paidAt: null
      }
    });
    const totalUnpaid = unpaidEarnings.reduce((sum, e) => sum + e.amount, 0);

    return NextResponse.json({
      earnings,
      summary: {
        totalEarnings,
        totalBaseFee,
        totalDistanceFee,
        totalBonus,
        totalUnpaid,
        count: earnings.length
      }
    });
  } catch (error) {
    console.error('Error fetching earnings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch earnings' },
      { status: 500 }
    );
  }
}

// PATCH - Request payout / withdraw earnings
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    // Get courier ID from user ID
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
      include: { profile: true }
    });

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 });
    }

    // Get all unpaid earnings
    const unpaidEarnings = await prisma.earning.findMany({
      where: {
        courierId: courier.id,
        paidAt: null
      }
    });

    const totalUnpaid = unpaidEarnings.reduce((sum, e) => sum + e.amount, 0);

    if (totalUnpaid <= 0) {
      return NextResponse.json(
        { error: 'Tidak ada saldo yang dapat ditarik' },
        { status: 400 }
      );
    }

    // Check if courier has bank account
    if (!courier.profile?.bankName || !courier.profile?.accountNumber) {
      return NextResponse.json(
        { error: 'Silakan lengkapi data rekening bank terlebih dahulu di profil Anda' },
        { status: 400 }
      );
    }

    // Create payout record (in a real app, this would integrate with payment gateway)
    // For now, we'll just mark as pending payout
    const payoutRecord = await prisma.earning.updateMany({
      where: {
        courierId: courier.id,
        paidAt: null
      },
      data: {
        paidAt: new Date(), // Mark as processing
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Permintaan penarikan saldo berhasil diproses',
      amount: totalUnpaid,
      bankName: courier.profile.bankName,
      accountNumber: courier.profile.accountNumber,
      accountName: courier.profile.accountName,
      status: 'PROCESSING'
    });

  } catch (error) {
    console.error('Error processing payout:', error);
    return NextResponse.json(
      { error: 'Gagal memproses penarikan saldo' },
      { status: 500 }
    );
  }
}
