import { Metadata } from 'next'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Generate dynamic metadata for blog post
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  
  try {
    // Fetch post from database - query only by slug (string)
    const post = await prisma.blogPost.findUnique({
      where: { slug },
      include: {
        author: true,
        category: true,
        tags: {
          include: {
            tag: true
          }
        }
      }
    })
    
    if (post) {
      // Get tags as string array
      const tagsArray = post.tags?.map((pt: { tag: { name: string } }) => pt.tag.name) || []
      
      const title = post.seoTitle || `${post.title} - KirimCepat Blog`
      const description = post.seoDescription || post.excerpt || `${post.title} - Baca artikel lengkap tentang ${post.title} di KirimCepat Blog. Dapatkan wawasan terbaru tentang industri logistik dan bisnis.`
      const canonicalUrl = `/blog/${post.slug}`
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kirimcepat.com'
      
      return {
        title,
        description: description.slice(0, 160),
        keywords: (() => {
          try {
            return post.seoKeywords ? JSON.parse(post.seoKeywords) : tagsArray.length > 0 ? tagsArray : ['logistik', 'pengiriman', 'kirim cepat']
          } catch {
            return tagsArray.length > 0 ? tagsArray : ['logistik', 'pengiriman', 'kirim cepat']
          }
        })(),
        openGraph: {
          title,
          description: description.slice(0, 160),
          type: 'article',
          locale: 'id_ID',
          siteName: 'KirimCepat',
          url: `${siteUrl}${canonicalUrl}`,
          publishedTime: post.publishedAt?.toISOString() || post.createdAt.toISOString(),
          modifiedTime: post.updatedAt?.toISOString() || post.createdAt.toISOString(),
          authors: [post.author?.name || 'KirimCepat'],
          tags: tagsArray,
          images: post.coverImage ? [
            {
              url: post.coverImage.startsWith('http') ? post.coverImage : `${siteUrl}${post.coverImage}`,
              width: 1200,
              height: 630,
              alt: post.coverImageAlt || post.title
            }
          ] : [
            {
              url: `${siteUrl}/og/blog-og.png`,
              width: 1200,
              height: 630,
              alt: 'KirimCepat Blog'
            }
          ]
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description: description.slice(0, 160),
          images: post.coverImage ? [post.coverImage.startsWith('http') ? post.coverImage : `${siteUrl}${post.coverImage}`] : ['/og/blog-og.png']
        },
        alternates: {
          canonical: `${siteUrl}${canonicalUrl}`
        },
        robots: {
          index: post.status === 'PUBLISHED',
          follow: true,
          googleBot: {
            index: post.status === 'PUBLISHED',
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1
          }
        }
      }
    }
  } catch (error) {
    console.error('Error generating metadata:', error)
  }
  
  // Fallback metadata if post not found
  return {
    title: 'Artikel Tidak Ditemukan - KirimCepat Blog',
    description: 'Artikel yang Anda cari tidak ditemukan.',
    robots: {
      index: false,
      follow: false
    }
  }
}

export default function BlogPostLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
