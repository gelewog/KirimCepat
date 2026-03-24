import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Cache duration in seconds (1 hour)
const CACHE_DURATION = 3600

// Simple in-memory cache implementation
const cache = new Map<string, { data: Record<string, unknown>; expiry: number }>()

function getFromCache(key: string): Record<string, unknown> | null {
  const cached = cache.get(key)
  if (cached && cached.expiry > Date.now()) {
    return {
      ...cached.data,
      cached: true
    } as Record<string, unknown>
  }
  cache.delete(key)
  return null
}

function setCache(key: string, data: Record<string, unknown>, durationSeconds: number): void {
  cache.set(key, {
    data,
    expiry: Date.now() + durationSeconds * 1000
  })
}

function clearFaqCache(): void {
  for (const key of cache.keys()) {
    if (key.startsWith('faq:')) {
      cache.delete(key)
    }
  }
}

// GET - Fetch all FAQs for customer with caching
export async function GET() {
  try {
    // Try to get cached data first
    const cacheKey = 'faq:customer:all'
    const cachedData = getFromCache(cacheKey)
    
    if (cachedData) {
      return NextResponse.json(cachedData)
    }

    const faqs = await prisma.fAQ.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        question: true,
        answer: true,
        category: true,
        order: true,
        isActive: true
      }
    })
    
    let responseData: Record<string, unknown>
    
    if (faqs.length === 0) {
      const defaultFAQs = [
        { id: 1, question: 'Apa itu KirimCepat?', answer: 'KirimCepat adalah layanan pengiriman paket yang cepat dan terpercaya dengan jangkauan seluruh Indonesia.', category: 'general', order: 1, isActive: true },
        { id: 2, question: 'Bagaimana cara menggunakan layanan KirimCepat?', answer: 'Anda dapat menggunakan layanan KirimCepat dengan mengunduh aplikasi kami atau mengakses website.', category: 'general', order: 2, isActive: true },
        { id: 3, question: 'Berapa biaya pengiriman?', answer: 'Biaya pengiriman tergantung pada berat paket, jarak tujuan, dan jenis layanan yang dipilih.', category: 'delivery', order: 3, isActive: true },
        { id: 4, question: 'Berapa lama waktu pengiriman?', answer: 'Lama pengiriman tergantung pada jarak dan layanan yang dipilih.', category: 'delivery', order: 4, isActive: true },
        { id: 5, question: 'Bagaimana cara melacak paket?', answer: 'Anda dapat melacak paket dengan memasukkan nomor resi di kolom pelacakan.', category: 'delivery', order: 5, isActive: true },
        { id: 6, question: 'Apa yang harus dilakukan jika paket hilang atau rusak?', answer: 'Jika paket Anda hilang atau rusak, segera hubungi layanan pelanggan kami.', category: 'delivery', order: 6, isActive: true },
        { id: 7, question: 'Metode pembayaran apa saja yang tersedia?', answer: 'Kami menerima transfer bank, e-wallet, dan kartu kredit/debit.', category: 'payment', order: 7, isActive: true },
        { id: 8, question: 'Apakah data pribadi saya aman?', answer: 'Ya, kami sangat memperhatikan keamanan data pribadi Anda.', category: 'account', order: 8, isActive: true }
      ]
      
      responseData = {
        success: true,
        message: 'FAQs retrieved successfully (default data)',
        faqs: defaultFAQs,
        cached: false
      }
    } else {
      responseData = {
        success: true,
        message: 'FAQs retrieved successfully',
        faqs,
        cached: false
      }
      
      // Cache the data
      setCache(cacheKey, responseData, CACHE_DURATION)
    }
    
    return NextResponse.json(responseData, {
      headers: {
        'Cache-Control': `public, s-maxage=${CACHE_DURATION}, stale-while-revalidate=${CACHE_DURATION * 2}`
      }
    })
  } catch (error) {
    console.error('Error fetching FAQs:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to fetch FAQs' },
      { status: 500 }
    )
  }
}

// POST - Clear cache (can be called after admin updates FAQ)
export async function POST() {
  try {
    clearFaqCache()
    
    return NextResponse.json({
      success: true,
      message: 'FAQ cache cleared successfully'
    })
  } catch (error) {
    console.error('Error clearing FAQ cache:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to clear cache' },
      { status: 500 }
    )
  }
}
