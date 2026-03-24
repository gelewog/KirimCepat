import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Achievement types with their definitions
const ACHIEVEMENT_TYPES: Record<string, { title: string; description: string; target: number; reward: number }> = {
  FIRST_DELIVERY: { title: 'Delivery Pertama', description: 'Selesaikan pengiriman pertama Anda', target: 1, reward: 10000 },
  DELIVERY_10: { title: 'Pengantar Handal', description: 'Selesaikan 10 pengiriman', target: 10, reward: 50000 },
  DELIVERY_50: { title: 'Kurir Profesional', description: 'Selesaikan 50 pengiriman', target: 50, reward: 150000 },
  DELIVERY_100: { title: 'Master Kurir', description: 'Selesaikan 100 pengiriman', target: 100, reward: 300000 },
  DELIVERY_500: { title: 'Legendary Courier', description: 'Selesaikan 500 pengiriman', target: 500, reward: 1000000 },
  SPEED_DEMON: { title: 'Speed Demon', description: 'Selesaikan 10 pengiriman di bawah estimasi', target: 10, reward: 25000 },
  FIVE_STARS: { title: 'Bintang 5', description: 'Dapatkan rating 5 bintang 20 kali', target: 20, reward: 75000 },
  NO_COMPLAINTS: { title: 'Tanpa Keluhan', description: 'Selesaikan 30 pengiriman tanpa masalah', target: 30, reward: 50000 },
  EARLY_BIRD: { title: 'Early Bird', description: 'Terima 20 job di bawah 5 menit setelah posted', target: 20, reward: 40000 },
  NIGHT_OWL: { title: 'Night Owl', description: 'Selesaikan 10 pengiriman malam hari', target: 10, reward: 30000 },
  PERFECT_WEEK: { title: 'Minggu Sempurna', description: 'Selesaikan 50 pengiriman dalam satu minggu', target: 50, reward: 100000 },
  STREAK_7: { title: '7 Hari Beruntun', description: 'Terima minimal 1 job setiap hari selama 7 hari', target: 7, reward: 60000 },
  STREAK_30: { title: '30 Hari Beruntun', description: 'Terima minimal 1 job setiap hari selama 30 hari', target: 30, reward: 250000 },
};

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get courier ID from user ID
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id }
    });

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 });
    }

    // Get existing achievements
    const achievements = await prisma.courierAchievement.findMany({
      where: { courierId: courier.id },
      orderBy: { updatedAt: 'desc' }
    });

    // Get delivery stats for auto-achievement tracking
    const deliveryCount = await prisma.delivery.count({
      where: { 
        courierId: courier.id,
        status: 'TERKIRIM'
      }
    });

    // Auto-create/update achievements based on stats
    const achievementUpdates = [];
    
    // Check delivery count achievements
    if (deliveryCount >= 1 && !achievements.find(a => a.achievementType === 'FIRST_DELIVERY' && a.isCompleted)) {
      achievementUpdates.push({
        courierId: courier.id,
        achievementType: 'FIRST_DELIVERY',
        title: ACHIEVEMENT_TYPES.FIRST_DELIVERY.title,
        description: ACHIEVEMENT_TYPES.FIRST_DELIVERY.description,
        target: ACHIEVEMENT_TYPES.FIRST_DELIVERY.target,
        progress: Math.min(deliveryCount, ACHIEVEMENT_TYPES.FIRST_DELIVERY.target),
        isCompleted: deliveryCount >= ACHIEVEMENT_TYPES.FIRST_DELIVERY.target,
        completedAt: deliveryCount >= ACHIEVEMENT_TYPES.FIRST_DELIVERY.target ? new Date() : null,
        reward: ACHIEVEMENT_TYPES.FIRST_DELIVERY.reward
      });
    }

    if (deliveryCount >= 10 && !achievements.find(a => a.achievementType === 'DELIVERY_10' && a.isCompleted)) {
      achievementUpdates.push({
        courierId: courier.id,
        achievementType: 'DELIVERY_10',
        title: ACHIEVEMENT_TYPES.DELIVERY_10.title,
        description: ACHIEVEMENT_TYPES.DELIVERY_10.description,
        target: ACHIEVEMENT_TYPES.DELIVERY_10.target,
        progress: Math.min(deliveryCount, ACHIEVEMENT_TYPES.DELIVERY_10.target),
        isCompleted: deliveryCount >= ACHIEVEMENT_TYPES.DELIVERY_10.target,
        completedAt: deliveryCount >= ACHIEVEMENT_TYPES.DELIVERY_10.target ? new Date() : null,
        reward: ACHIEVEMENT_TYPES.DELIVERY_10.reward
      });
    }

    if (deliveryCount >= 50 && !achievements.find(a => a.achievementType === 'DELIVERY_50' && a.isCompleted)) {
      achievementUpdates.push({
        courierId: courier.id,
        achievementType: 'DELIVERY_50',
        title: ACHIEVEMENT_TYPES.DELIVERY_50.title,
        description: ACHIEVEMENT_TYPES.DELIVERY_50.description,
        target: ACHIEVEMENT_TYPES.DELIVERY_50.target,
        progress: Math.min(deliveryCount, ACHIEVEMENT_TYPES.DELIVERY_50.target),
        isCompleted: deliveryCount >= ACHIEVEMENT_TYPES.DELIVERY_50.target,
        completedAt: deliveryCount >= ACHIEVEMENT_TYPES.DELIVERY_50.target ? new Date() : null,
        reward: ACHIEVEMENT_TYPES.DELIVERY_50.reward
      });
    }

    // Create/update achievements in database
    for (const update of achievementUpdates) {
      await prisma.courierAchievement.upsert({
        where: {
          courierId_achievementType: {
            courierId: courier.id,
            achievementType: update.achievementType
          }
        },
        update: {
          progress: update.progress,
          isCompleted: update.isCompleted,
          completedAt: update.completedAt
        },
        create: update
      });
    }

    // Fetch final achievements
    const finalAchievements = await prisma.courierAchievement.findMany({
      where: { courierId: courier.id },
      orderBy: [
        { isCompleted: 'desc' },
        { completedAt: 'desc' },
        { updatedAt: 'desc' }
      ]
    });

    // Calculate totals
    const completedCount = finalAchievements.filter(a => a.isCompleted).length;
    const totalRewards = finalAchievements
      .filter(a => a.isCompleted && a.reward)
      .reduce((sum, a) => sum + (a.reward || 0), 0);

    return NextResponse.json({
      achievements: finalAchievements,
      stats: {
        deliveryCount,
        completedCount,
        totalRewards,
        inProgressCount: finalAchievements.filter(a => !a.isCompleted).length
      }
    });
  } catch (error) {
    console.error('Error fetching achievements:', error);
    return NextResponse.json(
      { error: 'Failed to fetch achievements' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { achievementType, progress = 1 } = body;

    if (!achievementType || !ACHIEVEMENT_TYPES[achievementType]) {
      return NextResponse.json(
        { error: 'Invalid achievement type' },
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

    const achievementDef = ACHIEVEMENT_TYPES[achievementType];

    // Check if achievement already exists
    const existing = await prisma.courierAchievement.findUnique({
      where: {
        courierId_achievementType: {
          courierId: courier.id,
          achievementType
        }
      }
    });

    if (existing?.isCompleted) {
      return NextResponse.json(
        { error: 'Achievement already completed' },
        { status: 400 }
      );
    }

    const newProgress = (existing?.progress || 0) + progress;
    const isCompleted = newProgress >= achievementDef.target;

    const achievement = await prisma.courierAchievement.upsert({
      where: {
        courierId_achievementType: {
          courierId: courier.id,
          achievementType
        }
      },
      update: {
        progress: newProgress,
        isCompleted,
        completedAt: isCompleted ? new Date() : existing?.completedAt
      },
      create: {
        courierId: courier.id,
        achievementType,
        title: achievementDef.title,
        description: achievementDef.description,
        target: achievementDef.target,
        progress: newProgress,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
        reward: achievementDef.reward
      }
    });

    // Create notification for completed achievement
    if (isCompleted && !existing?.isCompleted) {
      await prisma.pushNotification.create({
        data: {
          userId: session.user.id,
          title: '🎉 Achievement Completed!',
          body: `Selamat! Anda telah menyelesaikan achievement "${achievementDef.title}"`,
          type: 'PROMO',
          data: JSON.stringify({ achievementType, reward: achievementDef.reward })
        }
      });
    }

    return NextResponse.json({
      achievement,
      completed: isCompleted,
      reward: isCompleted ? achievementDef.reward : 0
    });
  } catch (error) {
    console.error('Error updating achievement:', error);
    return NextResponse.json(
      { error: 'Failed to update achievement' },
      { status: 500 }
    );
  }
}
