import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logConfigUpdate } from '@/lib/audit'

export async function PUT(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const key = params.key
    const body = await request.json()
    const { value } = body

    if (value === undefined) {
      return NextResponse.json(
        { error: 'Value wajib diisi' },
        { status: 400 }
      )
    }

    const existing = await prisma.systemConfig.findUnique({
      where: { key },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Config tidak ditemukan' }, { status: 404 })
    }

    const config = await prisma.systemConfig.update({
      where: { key },
      data: { value },
    })

    // Log audit
    await logConfigUpdate(session.user.id, key, existing.value, value)

    return NextResponse.json(config)
  } catch (error) {
    console.error('Update config error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const key = params.key

    const existing = await prisma.systemConfig.findUnique({
      where: { key },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Config tidak ditemukan' }, { status: 404 })
    }

    await prisma.systemConfig.delete({
      where: { key },
    })

    return NextResponse.json({ message: 'Config berhasil dihapus' })
  } catch (error) {
    console.error('Delete config error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
