import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const prisma = new PrismaClient()

// Valid transaction types
const VALID_TYPES = ['TOP_UP', 'PAYMENT', 'REFUND', 'WITHDRAWAL']
const VALID_STATUSES = ['PENDING', 'COMPLETED', 'FAILED']

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized - Silakan login terlebih dahulu' }, { status: 401 })
    }

    // Get customer by userId
    const customer = await prisma.customer.findUnique({
      where: { userId: parseInt(session.user.id as string) },
      include: { 
        wallet: {
          include: {
            transactions: {
              orderBy: { createdAt: 'desc' },
              take: 50
            }
          }
        }
      }
    })

    // If no customer found, return empty wallet
    if (!customer) {
      return NextResponse.json({
        wallet: {
          balance: 0,
          pendingBalance: 0,
          totalTopUp: 0,
          totalSpent: 0
        },
        transactions: []
      })
    }

    // If no wallet exists, create one
    if (!customer.wallet) {
      const newWallet = await prisma.customerWallet.create({
        data: { customerId: customer.id }
      })

      return NextResponse.json({
        wallet: {
          id: newWallet.id,
          balance: newWallet.balance,
          pendingBalance: newWallet.pendingBalance,
          totalTopUp: newWallet.totalTopUp,
          totalSpent: newWallet.totalSpent
        },
        transactions: []
      })
    }

    // Return wallet data
    const response = NextResponse.json({
      wallet: {
        id: customer.wallet.id,
        balance: customer.wallet.balance,
        pendingBalance: customer.wallet.pendingBalance,
        totalTopUp: customer.wallet.totalTopUp,
        totalSpent: customer.wallet.totalSpent
      },
      transactions: customer.wallet.transactions.map(t => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        description: t.description,
        status: t.status,
        referenceId: t.referenceId,
        referenceType: t.referenceType,
        createdAt: t.createdAt.toISOString()
      }))
    })
    
    // Add caching headers - cache for 30 seconds, revalidate after 60 seconds
    response.headers.set('Cache-Control', 'private, max-age=30, stale-while-revalidate=60')
    return response
  } catch (error) {
    console.error('Error fetching wallet:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized - Silakan login terlebih dahulu' }, { status: 401 })
    }

    const body = await request.json()
    const { amount, type, description, referenceId, referenceType } = body

    // Validate required fields
    if (!amount || !type) {
      return NextResponse.json(
        { error: 'Amount dan type wajib diisi' },
        { status: 400 }
      )
    }

    // Validate amount
    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json(
        { error: 'Amount harus angka positif' },
        { status: 400 }
      )
    }

    // Validate type
    const upperType = type.toUpperCase()
    if (!VALID_TYPES.includes(upperType)) {
      return NextResponse.json(
        { error: `Type tidak valid. Gunakan: ${VALID_TYPES.join(', ')}` },
        { status: 400 }
      )
    }

    // Get customer
    const customer = await prisma.customer.findUnique({
      where: { userId: parseInt(session.user.id as string) },
      include: { wallet: true }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Data customer tidak ditemukan' },
        { status: 404 }
      )
    }

    // Create wallet if doesn't exist
    let wallet = customer.wallet
    if (!wallet) {
      wallet = await prisma.customerWallet.create({
        data: { customerId: customer.id }
      })
    }

    // Validate withdrawal has sufficient balance
    if (upperType === 'WITHDRAWAL' && wallet.balance < parsedAmount) {
      return NextResponse.json(
        { error: 'Saldo tidak mencukupi untuk penarikan' },
        { status: 400 }
      )
    }

    // Create transaction and update wallet balance
    const transaction = await prisma.$transaction(async (tx) => {
      // Create the transaction record
      const newTransaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet!.id,
          type: upperType,
          amount: parsedAmount,
          description: description || '',
          referenceId: referenceId ? parseInt(referenceId) : null,
          referenceType: referenceType || null,
          status: upperType === 'PAYMENT' ? 'COMPLETED' : 'PENDING'
        }
      })

      // Update wallet balance based on transaction type
      let balanceUpdate = {}
      if (upperType === 'TOP_UP' || upperType === 'REFUND') {
        balanceUpdate = {
          balance: { increment: parsedAmount },
          totalTopUp: { increment: parsedAmount }
        }
      } else if (upperType === 'PAYMENT' || upperType === 'WITHDRAWAL') {
        balanceUpdate = {
          balance: { decrement: parsedAmount },
          totalSpent: { increment: parsedAmount }
        }
      }

      await tx.customerWallet.update({
        where: { id: wallet!.id },
        data: balanceUpdate
      })

      return newTransaction
    })

    return NextResponse.json({
      message: 'Transaksi berhasil dibuat',
      transaction: {
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        status: transaction.status
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Error processing wallet transaction:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    )
  }
}
