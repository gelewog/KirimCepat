import { Metadata } from 'next'
import { Suspense } from 'react'
import Providers from '@/components/Providers'

// Dynamic metadata for blog listing page
export const metadata: Metadata = {
  title: 'Blog & Artikel - KirimCepat',
  description: 'Dapatkan wawasan terbaru tentang industri logistik, tips bisnis, dan inovasi teknologi dari para ahli KirimCepat. Baca artikel informatif tentang pengiriman, e-commerce, dan teknologi物流.',
  keywords: ['blog logistik', 'artikel pengiriman', 'tips bisnis', 'teknologi', 'kirim cepat', 'ecommerce', 'UMKM'],
  openGraph: {
    title: 'Blog & Artikel - KirimCepat',
    description: 'Dapatkan wawasan terbaru tentang industri logistik, tips bisnis, dan inovasi teknologi dari para ahli KirimCepat.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'KirimCepat',
    url: '/blog',
    images: [
      {
        url: '/og/blog-og.png',
        width: 1200,
        height: 630,
        alt: 'Blog KirimCepat - Artikel tentang Logistik dan Bisnis'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog & Artikel - KirimCepat',
    description: 'Dapatkan wawasan terbaru tentang industri logistik, tips bisnis, dan inovasi teknologi.',
    images: ['/og/blog-og.png']
  },
  alternates: {
    canonical: 'https://kirimcepat.com/blog'
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Providers>
      <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div></div>}>
        {children}
      </Suspense>
    </Providers>
  )
}
