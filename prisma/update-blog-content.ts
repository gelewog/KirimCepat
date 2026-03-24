/**
 * Script untuk mengupdate konten blog статьи
 * Membuat konten lebih interaktif dengan HTML elements
 * 
 * Cara menjalankan:
 * npx tsx prisma/update-blog-content.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const newContent = `<h2>10 Tips Agar Paket Anda Tiba dengan Aman dan Cepat</h2>

<p>Mengirim paket memang terlihat mudah, tapi ada banyak hal yang perlu diperhatikan agar paket tiba di tujuan dalam kondisi prima. Berikut adalah 10 tips lengkap dari Kirim Cepat yang akan membantu Anda menghindari masalah umum dalam pengiriman:</p>

<h3>🚀 Mengapa Packaging Itu Penting?</h3>

<p>Packaging yang tepat adalah fondasi pengiriman yang sukses. Banyak masalah kerusakan paket terjadi karena kurangnya perhatian pada proses pengemasan. Dengan mengikuti tips di bawah, Anda dapat memastikan paket sampai dengan aman.</p>

<h3>1. Gunakan Kemasan yang Tepat</h3>

<p>Pilih kotak yang sesuai ukuran dengan barang Anda. Hindari kotak yang terlalu besar karena barang akan bergeser saat pengiriman. Gunakan kardus berkualitas tinggi dengan gelombang yang kuat.</p>

<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Tips Pro:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Gunakan kotak dengan minimal 3 lapisan gelombang untuk perlindungan ekstra.</p>
</div>

<h3>2. Lapisi dengan Material Pelindung</h3>

<p>Gunakan bubble wrap, styrofoam, atau newspaper untuk melindungi barang fragile. Bungkus setiap item secara individual untuk mencegah gesekan antar barang.</p>

<h3>3. Rekem Semua Bagian Kotak</h3>

<p>Pastikan semua sisi kotak direkem dengan kuat menggunakan pita packing yang berkualitas. Gunakan teknik perekaman H-pattern untuk kekuatan maksimal.</p>

<h3>4. Label yang Jelas dan Lengkap</h3>

<p>Tuliskan nama penerima, alamat lengkap, dan nomor telepon dengan jelas. Tambahkan label cadangan di dalam paket sebagai antisipasi.</p>

<h3>5. Asuransi Pengiriman</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">🛡️ Pelajari Tentang Asuransi Pengiriman</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Untuk barang berharga, selalu gunakan layanan asuransi untuk melindungi nilai paket Anda. Premi asuransi biasanya 0.5-1% dari nilai barang.</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>perlindungan penuh untuk barang elektronik</li>
      <li>ganti rugi jika hilang atau rusak</li>
      <li>proses klaim yang cepat</li>
    </ul>
  </div>
</details>

<h3>6. Pilih Layanan yang Tepat</h3>

<p>Pilih layanan pengiriman sesuai kebutuhan: reguler untuk hemat, ekspress untuk mendesak. Pertimbangkan juga asuransi untuk barang bernilai tinggi.</p>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Reguler</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">2-5 hari kerja, harga hemat</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">⚡</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Express</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">1-2 hari kerja, lebih cepat</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🎯</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Same Day</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Hari yang sama, instan</p>
  </div>
</div>

<h3>7. Lacak Paket Secara Berkala</h3>

<p>Gunakan nomor resi untuk melacak status paket Anda secara real-time. Dengan melacak, Anda bisa segera mengetahui jika ada masalah.</p>

<h3>8. Hindari Mengirim Barang Terlarang</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #f87171; font-weight: 600;">🚫 Lihat Daftar Barang Terlarang</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Pastikan barang Anda tidak termasuk dalam kategori barang yang dilarang kirim:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Bahan peledak dan mudah terbakar</li>
      <li>Senjata dan amunisi</li>
      <li>Narkoba dan zat psikotropika</li>
      <li>Barang curian atau ilegal</li>
      <li>Flora dan fauna dilindungi</li>
    </ul>
  </div>
</details>

<h3>9. Verifikasi Alamat Penerima</h3>

<p>Konfirmasikan alamat lengkap kepada penerima sebelum mengirim. Pastikan tidak ada kesalahan alamat yang dapat menyebabkan paket tersesat.</p>

<h3>10. Simpan Bukti Pengiriman</h3>

<p>Simpan struk atau resi sebagai bukti jika terjadi masalah. Dokumentasikan juga kondisi paket dengan foto sebelum dikirim.</p>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🎉 Yuk, Coba Layanan Kirim Cepat!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Nikmati pengalaman pengiriman paket yang mudah, aman, dan terpercaya.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket Sekarang</a>
</div>

<p style="text-align: center; color: #64748b;">Dengan mengikuti tips di atas, paket Anda akan tiba dengan aman dan cepat! Hubungi Kirim Cepat untuk pengalaman pengiriman terbaik.</p>`

async function main() {
  console.log('🚀 Starting blog content update...')

  // Find the post by slug
  const post = await prisma.blogPost.findFirst({
    where: { slug: '10-tips-agar-paket-anda-tiba-dengan-aman-dan-cepat' }
  })

  if (!post) {
    console.log('❌ Article not found!')
    return
  }

  console.log('✅ Found article:', post.title)

  // Update the content
  const updatedPost = await prisma.blogPost.update({
    where: { id: post.id },
    data: { 
      content: newContent,
      // Also update SEO fields
      seoTitle: '10 Tips Agar Paket Tiba Aman dan Cepat | Kirim Cepat',
      seoDescription: 'Pelajari 10 tips jitu agar paket Anda tiba dengan aman dan cepat. Panduan lengkap packaging, pemilihan layanan, dan tracking dari Kirim Cepat.',
      seoKeywords: 'tips kirim paket, paket aman, pengiriman cepat, cara kemas paket, layanan kurir'
    }
  })

  console.log('✅ Article updated successfully!')
  console.log('📝 New content length:', newContent.length, 'characters')
}

main()
  .catch((e) => {
    console.error('❌ Error during update:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
