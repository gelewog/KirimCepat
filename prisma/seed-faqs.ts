/**
 * FAQ Seeding Script
 * Cara menjalankan: npx tsx prisma/seed-faqs.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const faqsData = [
  // General Category
  {
    question: 'Apa itu KirimCepat?',
    answer: 'KirimCepat adalah layanan pengiriman paket yang cepat dan terpercaya dengan jangkauan seluruh Indonesia. Kami menawarkan berbagai layanan pengiriman mulai dari reguler, express, hingga same-day delivery. Dengan jaringan kurir yang luas dan teknologi pelacakan real-time, kami memastikan paket Anda sampai dengan aman dan tepat waktu.',
    category: 'general',
    order: 1,
    isActive: true
  },
  {
    question: 'Bagaimana cara menggunakan layanan KirimCepat?',
    answer: 'Anda dapat menggunakan layanan KirimCepat dengan mengunduh aplikasi kami atau mengakses website. Pilih layanan yang diinginkan, masukkan alamat pengirim dan penerima, serta jadwalkan penjemputan atau antar sendiri ke titik layanan terdekat. Setelah itu, kurir kami akan mengambil paket sesuai jadwal dan memberikan nomor resi untuk pelacakan.',
    category: 'general',
    order: 2,
    isActive: true
  },
  {
    question: 'Apa saja jenis layanan pengiriman yang tersedia?',
    answer: 'KirimCepat menawarkan beberapa jenis layanan pengiriman: (1) Reguler - pengiriman 2-5 hari kerja dengan harga terjangkau, (2) Express - pengiriman 1-2 hari kerja lebih cepat, (3) Same-Day Delivery - pengiriman di hari yang sama untuk kota yang sama, (4) International - pengiriman ke luar negeri.',
    category: 'general',
    order: 3,
    isActive: true
  },
  {
    question: 'Apakah KirimCepat tersedia di kota saya?',
    answer: 'KirimCepat melayani pengiriman ke seluruh Indonesia termasuk kota-kota besar, kecil, dan wilayah terpencil. Untuk memastikan layanan tersedia di lokasi Anda, silakan gunakan fitur "Cek Tarif" di aplikasi atau hubungi customer service kami.',
    category: 'general',
    order: 4,
    isActive: true
  },

  // Delivery Category
  {
    question: 'Berapa biaya pengiriman?',
    answer: 'Biaya pengiriman tergantung pada beberapa faktor: (1) Berat paket, (2) Jarak tujuan, (3) Jenis layanan yang dipilih, (4) Nilai asuransi (jika diperlukan). Anda dapat menghitung estimasi biaya melalui fitur "Cek Tarif" di aplikasi atau website kami secara gratis.',
    category: 'delivery',
    order: 5,
    isActive: true
  },
  {
    question: 'Berapa lama waktu pengiriman?',
    answer: 'Lama pengiriman tergantung pada jarak dan layanan yang dipilih: (1) Reguler: 2-5 hari kerja, (2) Express: 1-2 hari kerja, (3) Same-Day Delivery: Pengiriman di hari yang sama (untuk kota yang sama). Waktu pengiriman dapat bervariasi tergantung kondisi cuaca dan lalu lintas.',
    category: 'delivery',
    order: 6,
    isActive: true
  },
  {
    question: 'Bagaimana cara melacak paket?',
    answer: 'Anda dapat melacak paket dengan memasukkan nomor resi di kolom pelacakan yang tersedia di aplikasi atau website kami. Nomor resi akan kami kirimkan melalui SMS dan email setelah paket diambil. Anda juga dapat melihat status pengiriman secara real-time melalui fitur pelacakan.',
    category: 'delivery',
    order: 7,
    isActive: true
  },
  {
    question: 'Apa yang harus dilakukan jika paket hilang atau rusak?',
    answer: 'Jika paket Anda hilang atau rusak, segera hubungi layanan pelanggan kami melalui: (1) Chat di aplikasi, (2) Email ke cs@kirimcepat.com, (3) Telepon ke customer service. Tim kami akan segera memproses klaim Anda setelah menerima informasi lengkap sesuai dengan syarat dan ketentuan yang berlaku.',
    category: 'delivery',
    order: 8,
    isActive: true
  },
  {
    question: 'Apakah saya bisa mengubah alamat pengiriman?',
    answer: 'Anda dapat mengubah alamat pengiriman sebelum paket diambil oleh kurir. Silakan hubungi customer service atau edit melalui detail pengiriman di aplikasi Anda. Perubahan alamat mungkin dikenakan biaya tambahan tergantung jarak dan layanan yang dipilih.',
    category: 'delivery',
    order: 9,
    isActive: true
  },
  {
    question: 'Bagaimana jika penerima tidak ada di alamat?',
    answer: 'Jika penerima tidak ada di alamat, kurir akan mencoba menghubungi nomor telepon yang terdaftar. Jika tetap tidak dapat ditemui, paket akan disimpan di titik layanan terdekat selama 3x24 jam. Penerima dapat mengambil paket sendiri atau menjadwalkan pengiriman ulang melalui aplikasi.',
    category: 'delivery',
    order: 10,
    isActive: true
  },
  {
    question: 'Apa saja barang yang tidak boleh dikirim?',
    answer: 'Berikut barang-barang yang tidak dapat kami kirim: (1) Bahan peledak dan mudah terbakar, (2) Senjata dan amunisi, (3) Obat-obatan terlarang, (4) Hewan hidup, (5) Barang berharga tinggi tanpa asuransi, (6) Makanan mudah basi, (7) Barang ilegal. Untuk daftar lengkap, silakan lihat syarat dan ketentuan.',
    category: 'delivery',
    order: 11,
    isActive: true
  },

  // Payment Category
  {
    question: 'Metode pembayaran apa saja yang tersedia?',
    answer: 'Kami menerima berbagai metode pembayaran: (1) Transfer bank: BCA, BRI, Mandiri, BNI, (2) E-wallet: GoPay, OVO, Dana, LinkAja, ShopeePay, (3) Kartu kredit/debit: Visa, Mastercard, (4) Pembayaran di titik layanan (COD tersedia untuk area tertentu).',
    category: 'payment',
    order: 12,
    isActive: true
  },
  {
    question: 'Bagaimana cara melakukan pembayaran?',
    answer: 'Setelah membuat pesanan, Anda dapat melakukan pembayaran melalui: (1) Aplikasi KirimCepat, (2) Website, (3) Titik layanan terdekat. Untuk transfer bank, gunakan nomor virtual account yang tertera. Pembayaran harus dilakukan dalam 24 jam setelah pemesanan.',
    category: 'payment',
    order: 13,
    isActive: true
  },
  {
    question: 'Apakah pembayaran saya aman?',
    answer: 'Ya, semua transaksi pembayaran dilindungi dengan sistem enkripsi terkini dan standar keamanan PCI-DSS. Kami tidak menyimpan data kartu kredit/debit Anda. Setiap transaksi akan diverifikasi dan Anda akan menerima bukti pembayaran melalui email.',
    category: 'payment',
    order: 14,
    isActive: true
  },
  {
    question: 'Bagaimana jika pembayaran gagal?',
    answer: 'Jika pembayaran gagal, please check: (1) Saldo rekening/e-wallet mencukupi, (2) Kartu masih aktif dan tidak terblokir, (3) Koneksi internet stabil. Jika masih gagal, silakan coba lagi atau hubungi customer service. Jangan melakukan pembayaran ganda.',
    category: 'payment',
    order: 15,
    isActive: true
  },
  {
    question: 'Apakah saya bisa mendapatkan refund?',
    answer: 'Refund dapat dilakukan dalam kondisi: (1) Paket tidak dapat dikirim karena alasan dari pihak KirimCepat, (2) Pembayaran ganda, (3) Pembatalan sebelum paket diambil. Proses refund memerlukan waktu 3-7 hari kerja tergantung metode pembayaran.',
    category: 'payment',
    order: 16,
    isActive: true
  },

  // Account Category
  {
    question: 'Bagaimana cara membuat akun KirimCepat?',
    answer: 'Anda dapat membuat akun dengan: (1) Menggunakan aplikasi KirimCepat, (2) Melalui website kami. Klik "Daftar", masukkan nomor telepon, verifikasi OTP, lengkapi data diri, dan akun Anda siap digunakan. Gratis tanpa biaya pendaftaran.',
    category: 'account',
    order: 17,
    isActive: true
  },
  {
    question: 'Bagaimana cara reset password?',
    answer: 'Untuk reset password: (1) Klik "Lupa Password" di halaman login, (2) Masukkan email atau nomor telepon yang terdaftar, (3) Kami akan mengirim link reset ke email Anda, (4) Buat password baru. Pastikan password minimal 8 karakter dengan kombinasi huruf dan angka.',
    category: 'account',
    order: 18,
    isActive: true
  },
  {
    question: 'Apakah data pribadi saya aman?',
    answer: 'Ya, kami sangat memperhatikan keamanan data pribadi Anda. Semua data disimpan dengan enkripsi yang aman (AES-256) dan tidak dibagikan kepada pihak ketiga tanpa persetujuan tertulis dari Anda. Kami juga patuh terhadap regulasi UU PDP (Perlindungan Data Pribadi).',
    category: 'account',
    order: 19,
    isActive: true
  },
  {
    question: 'Bagaimana cara mengubah data profil?',
    answer: 'Anda dapat mengubah data profil melalui aplikasi: (1) Buka menu "Profil", (2) Klik "Edit Profil", (3) Ubah data yang diperlukan (nama, nomor telepon, email), (4) Simpan perubahan. Beberapa data mungkin memerlukan verifikasi ulang.',
    category: 'account',
    order: 20,
    isActive: true
  },
  {
    question: 'Apakah saya bisa menghapus akun?',
    answer: 'Ya, Anda dapat meminta penghapusan akun dengan menghubungi customer service. Kami akan memproses permintaan dalam 7 hari kerja. Harap note: (1) Semua riwayat pengiriman akan dihapus, (2) Saldo yang tersisa akan dikembalikan, (3) Tidak dapat dipulihkan setelah dihapus.',
    category: 'account',
    order: 21,
    isActive: true
  }
]

async function main() {
  console.log('🌱 Starting FAQ seeding...')

  try {
    // Delete existing FAQs
    await prisma.fAQ.deleteMany()
    console.log('✅ Deleted existing FAQs')

    // Create new FAQs
    for (const faq of faqsData) {
      await prisma.fAQ.create({
        data: faq
      })
    }

    console.log(`✅ Created ${faqsData.length} FAQs`)

    // Show summary
    const totalFAQs = await prisma.fAQ.count()
    const categoryCounts = await prisma.fAQ.groupBy({
      by: ['category'],
      _count: { category: true }
    })

    console.log('\n📊 FAQ Summary:')
    console.log(`   Total FAQs: ${totalFAQs}`)
    for (const cat of categoryCounts) {
      console.log(`   - ${cat.category}: ${cat._count.category}`)
    }

    console.log('\n✅ FAQ seeding completed!')
  } catch (error) {
    console.error('❌ Error seeding FAQs:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
