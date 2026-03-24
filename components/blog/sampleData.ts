// Sample Data for Blog Page

import { Category, Tag, Author, BlogPost, Series, Video } from './types'

export const sampleCategories: Category[] = [
  { id: '1', name: 'Semua', slug: 'all', count: 156, icon: 'Newspaper', color: 'blue' },
  { id: '2', name: 'Bisnis', slug: 'business', count: 42, icon: 'TrendingUp', color: 'green' },
  { id: '3', name: 'Teknologi', slug: 'technology', count: 38, icon: 'Zap', color: 'purple' },
  { id: '4', name: 'Tips', slug: 'tips', count: 35, icon: 'PenTool', color: 'yellow' },
  { id: '5', name: 'Logistik', slug: 'logistics', count: 28, icon: 'Package', color: 'cyan' },
  { id: '6', name: 'E-commerce', slug: 'ecommerce', count: 13, icon: 'ShoppingBag', color: 'pink' }
]

export const sampleTags: Tag[] = [
  { id: '1', name: 'logistik', slug: 'logistics', count: 45, color: 'blue' },
  { id: '2', name: 'e-commerce', slug: 'ecommerce', count: 38, color: 'green' },
  { id: '3', name: 'AI', slug: 'ai', count: 32, color: 'purple' },
  { id: '4', name: 'pengiriman', slug: 'shipping', count: 28, color: 'yellow' },
  { id: '5', name: 'UMKM', slug: 'umkm', count: 25, color: 'cyan' },
  { id: '6', name: 'tracking', slug: 'tracking', count: 22, color: 'pink' },
  { id: '7', name: 'inovasi', slug: 'innovation', count: 18, color: 'indigo' },
  { id: '8', name: 'tips', slug: 'tips', count: 15, color: 'orange' }
]

export const sampleAuthors: Author[] = [
  {
    id: '1',
    name: 'Ahmad Wijaya',
    role: 'CEO & Founder',
    avatar: '👨‍💼',
    bio: 'Pakar logistik dengan pengalaman 15+ tahun di industri pengiriman',
    posts: 12,
    followers: 1250,
    following: 89,
    social: {
      twitter: '@ahmadwijaya',
      linkedin: 'ahmadwijaya',
      github: 'awijaya'
    },
    expertise: ['Logistik', 'Supply Chain', 'Manajemen'],
    joinedDate: '2020-01-15'
  },
  {
    id: '2',
    name: 'Siti Rahayu',
    role: 'CTO',
    avatar: '👩‍💼',
    bio: 'Ahli teknologi dengan fokus pada AI dan otomatisasi logistik',
    posts: 8,
    followers: 890,
    following: 45,
    social: {
      twitter: '@siti_rahayu',
      linkedin: 'sitirahayu',
      github: 'srahayu'
    },
    expertise: ['AI', 'Machine Learning', 'Software Development'],
    joinedDate: '2020-03-20'
  },
  {
    id: '3',
    name: 'Budi Santoso',
    role: 'Head of Operations',
    avatar: '👨‍💻',
    bio: 'Mengelola ribuan pengiriman harian dengan sistem modern',
    posts: 15,
    followers: 2340,
    following: 156,
    social: {
      twitter: '@budi_santoso',
      linkedin: 'budisantoso'
    },
    expertise: ['Operasional', 'Manajemen Tim', 'Optimasi'],
    joinedDate: '2019-11-10'
  },
  {
    id: '4',
    name: 'Rina Permata',
    role: 'Head of Product',
    avatar: '👩‍💻',
    bio: 'Product manager yang fokus pada user experience',
    posts: 10,
    followers: 1670,
    following: 123,
    social: {
      twitter: '@rina_permata',
      linkedin: 'rinapermata',
      website: 'rina.dev'
    },
    expertise: ['Product Management', 'UX Design', 'Analytics'],
    joinedDate: '2020-06-01'
  }
]

export const samplePosts: BlogPost[] = [
  {
    id: '1',
    title: 'Revolusi AI dalam Industri Logistik: Masa Depan Pengiriman',
    excerpt: 'Bagaimana kecerdasan buatan mengubah cara kita mengelola rantai pasok dan pengiriman barang. Temukan 5 inovasi terbaru yang akan mengubah industri.',
    date: '2024-01-15',
    readTime: '8 min read',
    category: 'Teknologi',
    author: {
      id: '2',
      name: 'Siti Rahayu',
      role: 'CTO',
      avatar: '👩‍💼',
      bio: 'Ahli teknologi dengan fokus pada AI dan otomatisasi logistik'
    },
    image: '/blog/ai-logistics.jpg',
    tags: ['AI', 'teknologi', 'logistik', 'inovasi'],
    views: 1234,
    likes: 89,
    comments: 23,
    featured: true,
    trending: true,
    popular: true,
    readingTime: 8,
    wordCount: 2100
  },
  {
    id: '2',
    title: 'Panduan Lengkap Memulai Bisnis Online untuk UMKM',
    excerpt: 'Langkah-langkah praktis membangun bisnis online dari nol. Termasuk tips packaging, pengiriman, dan manajemen inventori.',
    date: '2024-01-10',
    readTime: '12 min read',
    category: 'Bisnis',
    author: {
      id: '1',
      name: 'Ahmad Wijaya',
      role: 'CEO',
      avatar: '👨‍💼'
    },
    image: '/blog/umkm-guide.jpg',
    tags: ['UMKM', 'bisnis online', 'tips', 'e-commerce'],
    views: 2341,
    likes: 156,
    comments: 45,
    featured: true,
    trending: true,
    popular: false
  },
  {
    id: '3',
    title: '5 Tips Packing Barang Pecah Belah yang Aman',
    excerpt: 'Jangan sampai barang pelanggan Anda rusak! Simak tips packing barang pecah belah yang benar dari para ahli.',
    date: '2024-01-05',
    readTime: '5 min read',
    category: 'Tips',
    author: {
      id: '3',
      name: 'Budi Santoso',
      role: 'Head Ops',
      avatar: '👨‍💻'
    },
    image: '/blog/packing-tips.jpg',
    tags: ['tips', 'packaging', 'barang pecah belah'],
    views: 3456,
    likes: 234,
    comments: 67,
    featured: false,
    trending: true,
    popular: true
  },
  {
    id: '4',
    title: 'Integrasi API KirimCepat: Teknis untuk Developer',
    excerpt: 'Panduan teknis lengkap untuk mengintegrasikan API KirimCepat ke dalam aplikasi e-commerce Anda.',
    date: '2024-01-01',
    readTime: '10 min read',
    category: 'Teknologi',
    author: {
      id: '2',
      name: 'Siti Rahayu',
      role: 'CTO',
      avatar: '👩‍💼'
    },
    image: '/blog/api-integration.jpg',
    tags: ['API', 'developer', 'integrasi', 'teknis'],
    views: 567,
    likes: 45,
    comments: 12,
    featured: false,
    trending: false,
    popular: false
  },
  {
    id: '5',
    title: 'Strategi Marketing untuk Jasa Pengiriman',
    excerpt: 'Bagaimana memasarkan jasa pengiriman di era digital? Simak strategi jitu yang bisa Anda terapkan.',
    date: '2023-12-28',
    readTime: '7 min read',
    category: 'Bisnis',
    author: {
      id: '1',
      name: 'Ahmad Wijaya',
      role: 'CEO',
      avatar: '👨‍💼'
    },
    image: '/blog/marketing-strategy.jpg',
    tags: ['marketing', 'strategi', 'digital marketing'],
    views: 789,
    likes: 67,
    comments: 19,
    featured: false,
    trending: false,
    popular: true
  },
  {
    id: '6',
    title: 'Mengenal Lebih Dalam Sistem Tracking Real-time',
    excerpt: 'Teknologi di balik fitur tracking yang memungkinkan Anda memantau paket secara real-time.',
    date: '2023-12-20',
    readTime: '6 min read',
    category: 'Teknologi',
    author: {
      id: '4',
      name: 'Rina Permata',
      role: 'Head Product',
      avatar: '👩‍💻'
    },
    image: '/blog/tracking-system.jpg',
    tags: ['tracking', 'teknologi', 'real-time', 'GPS'],
    views: 678,
    likes: 56,
    comments: 15,
    featured: false,
    trending: false,
    popular: false
  }
]

export const sampleSeries: Series[] = [
  {
    id: '1',
    name: 'Dasar-dasar Logistik',
    description: 'Seri artikel fundamental tentang logistik untuk pemula',
    episodes: 8,
    image: '/series/logistics-101.jpg',
    author: 'Tim KirimCepat'
  },
  {
    id: '2',
    name: 'Teknologi Logistik',
    description: 'Eksplorasi teknologi terbaru dalam industri logistik',
    episodes: 6,
    image: '/series/logistics-tech.jpg',
    author: 'Siti Rahayu'
  },
  {
    id: '3',
    name: 'Tips Bisnis Online',
    description: 'Panduan lengkap menjalankan bisnis online',
    episodes: 10,
    image: '/series/online-business.jpg',
    author: 'Ahmad Wijaya'
  }
]

export const sampleVideos: Video[] = [
  {
    id: '1',
    slug: 'tips-packing-untuk-pemula',
    title: 'Tips Packing untuk Pemula',
    description: 'Pelajari cara packing yang benar untuk pemula',
    videoUrl: '',
    thumbnailUrl: '',
    duration: 600,
    views: 1200,
    author: {
      id: '3',
      name: 'Budi Santoso',
      avatar: '👨‍💻'
    },
    publishedAt: '2024-01-10'
  },
  {
    id: '2',
    slug: 'optimasi-biaya-pengiriman',
    title: 'Optimasi Biaya Pengiriman',
    description: 'Cara menghemat biaya pengiriman',
    videoUrl: '',
    thumbnailUrl: '',
    duration: 900,
    views: 890,
    author: {
      id: '1',
      name: 'Ahmad Wijaya',
      avatar: '👨‍💼'
    },
    publishedAt: '2024-01-05'
  },
  {
    id: '3',
    slug: 'cara-menggunakan-api',
    title: 'Cara Menggunakan API',
    description: 'Tutorial lengkap penggunaan API KirimCepat',
    videoUrl: '',
    thumbnailUrl: '',
    duration: 1200,
    views: 560,
    author: {
      id: '2',
      name: 'Siti Rahayu',
      avatar: '👩‍💼'
    },
    publishedAt: '2024-01-01'
  }
]
