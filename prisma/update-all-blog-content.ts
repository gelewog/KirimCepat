/**
 * Script untuk mengupdate konten blog post ID 2-10
 * Menggunakan elemen interaktif dari blueprint-tagartikel.md
 * 
 * Cara menjalankan:
 * npx tsx prisma/update-all-blog-content.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Kumpulan konten interaktif untuk 9 artikel
const articlesContent = [
  {
    id: 2,
    title: "Cara Mengemas Paket Agar Tidak Rusak Saat Pengiriman",
    slug: "cara-mengemas-paket-agar-tidak-rusak-saat-pengiriman",
    content: `<h2>Cara Mengemas Paket Agar Tidak Rusak Saat Pengiriman</h2>

<p>Kerusakan paket saat pengiriman adalah masalah yang sering dihadapi. Dengan teknik mengemas yang tepat, Anda dapat mencegah hal ini terjadi dan memastikan barang sampai dengan aman ke tujuan.</p>

<h3>Mengapa Packaging Itu Penting?</h3>

<p>Packaging yang tepat adalah fondasi pengiriman yang sukses. Banyak masalah kerusakan paket terjadi karena kurangnya perhatian pada proses pengemasan.</p>

<!-- Gradient Box -->
<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Fakta:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">80% kerusakan paket terjadi karena packaging yang kurang baik!</p>
</div>

<h3>Pilih Kemasan yang Sesuai</h3>

<p>Kotak harus cukup kuat untuk menahan berat isinya. Gunakan kardus bergelombang untuk perlindungan ekstra.</p>

<!-- Grid Cards - Jenis Kemasan -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Kardus Biasa</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Untuk barang ringan</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🛡️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Double Wall</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Untuk barang berat</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Kotak Khusus</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Untuk elektronik</p>
  </div>
</div>

<h3>Teknik Lapisan Berlapis</h3>

<!-- Collapsible Details -->
<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">🛡️ Pelajari Teknik Lapisan</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p><strong>Lapisan 1:</strong> Bubble wrap pada setiap barang</p>
    <p><strong>Lapisan 2:</strong> Paper padding di sekeliling</p>
    <p><strong>Lapisan 3:</strong> Kotak dalam kotak untuk barang sangat rapuh</p>
  </div>
</details>

<h3>Pengisian Rongga</h3>

<p>Isi semua ruang kosong dalam kotak dengan material peredam seperti:</p>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Korek bekas
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Bubble wrap
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Styrofoam peanuts
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Kertas kraft
  </li>
</ul>

<h3>Perekatan yang Kuat</h3>

<p>Gunakan pita packing bening atau cokelat yang lebar. Rekem dengan pola H untuk kekuatan maksimal.</p>

<!-- Highlight Box -->
<div style="background: #1e293b; border-left: 4px solid #fbbf24; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #fbbf24;">⚠️ Peringatan</strong>
  <p style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0;">Jangan menggunakan lakban biasa untuk pengiriman!</p>
</div>

<h3>Label yang Tepat</h3>

<p>Tambahkan label "FRAGILE" atau "HANDLE WITH CARE" untuk barang rapuh.</p>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🛡️ Butuh Kemasan Khusus?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim dengan tenang bersama Kirim Cepat - kami akan menangani paket Anda dengan penuh kehati-hatian.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket Sekarang</a>
</div>`
  },
  {
    id: 3,
    title: "Panduan Lengkap: Cara Melacak Paket Kirim Cepat",
    slug: "panduan-lengkap-cara-melacak-paket-kirim-cepat",
    content: `<h2>Panduan Lengkap: Cara Melacak Paket Kirim Cepat</h2>

<p>Melacak paket kini semakin mudah dengan Kirim Cepat. Berikut panduan lengkapnya agar Anda selalu tahu keberadaan paket Anda.</p>

<h3>Mengapa Melacak Penting?</h3>

<p>Melacak paket memberikan ketenangan dan memungkinkan Anda untuk:</p>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Mengetahui lokasi paket secara real-time
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Memprediksi waktu tiba
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Mengatasi masalah lebih cepat
  </li>
</ul>

<h3>Cara Melacak via Website</h3>

<!-- Step by Step -->
<div style="background: #1e293b; border-radius: 8px; padding: 16px; margin: 16px 0; border: 1px solid #334155;">
  <ol style="color: #cbd5e1; padding-left: 20px; margin: 0;">
    <li style="margin-bottom: 12px;">Kunjungi website <strong style="color: white;">Kirim Cepat</strong></li>
    <li style="margin-bottom: 12px;">Cari kolom <strong style="color: white;">"Lacak Paket"</strong></li>
    <li style="margin-bottom: 12px;">Masukkan <strong style="color: white;">nomor resi</strong></li>
    <li style="margin-bottom: 0;">Klik tombol <strong style="color: white;">"Lacak"</strong></li>
  </ol>
</div>

<h3>Melacak via Aplikasi Mobile</h3>

<!-- Grid Cards - App Features -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">📱</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Buka Aplikasi</p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">👆</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Pilih Menu Lacak</p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">📷</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Scan Barcode</p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">📍</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Lihat Status</p>
  </div>
</div>

<h3>Melacak via WhatsApp</h3>

<!-- Highlight Box -->
<div style="background: #1e293b; border-left: 4px solid #22d3ee; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #22d3ee;">📱 Via WhatsApp</strong>
  <p style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0;">Kirim pesan dengan format: <code style="background: #334155; padding: 2px 6px; border-radius: 4px;">LACAK [nomor resi]</code> ke nomor WhatsApp resmi Kirim Cepat.</p>
</div>

<h3>Informasi yang Didapat?</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">📋 Lihat Semua Informasi</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Status paket saat ini</li>
      <li>Lokasi terakhir paket</li>
      <li>Riwayat pengiriman</li>
      <li>Perkiraan waktu tiba</li>
      <li>Informasi pengirim dan penerima</li>
    </ul>
  </div>
</details>

<h3>Tips Melacak Paket</h3>

<!-- Gradient Box -->
<div style="background: linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Tips Penting:</strong>
  <ul style="color: rgba(255,255,255,0.9); margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Simpan nomor resi dengan baik</li>
    <li>Lacak secara berkala untuk update terkini</li>
    <li>Hubungi customer service jika ada kendala</li>
  </ul>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">📦 Coba Sekarang!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Nikmati ketenangan dengan melacak paket Anda kapan saja bersama Kirim Cepat!</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #10b981; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket</a>
</div>`
  },
  {
    id: 4,
    title: "Apa Saja yang Tidak Boleh Dikirim Menggunakan Kurir?",
    slug: "apa-saja-yang-tidak-boleh-dikirim-menggunakan-kurir",
    content: `<h2>Apa Saja yang Tidak Boleh Dikirim Menggunakan Kurir?</h2>

<p>Sebelum mengirim paket, penting untuk mengetahui barang apa saja yang dilarang. Berikut panduan lengkapnya agar Anda tidak melanggar aturan.</p>

<!-- Warning Box -->
<div style="background: linear-gradient(135deg, #ef4444 0%, #f87171 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">⚠️ Peringatan Penting:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px; margin-bottom: 0;">Mengirim barang terlarang dapat mengakibatkan denda hukum hingga tuntutan pidana!</p>
</div>

<h3>Barang Berbahaya (Dangerous Goods)</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #ef4444;">
    <div style="font-size: 20px;">💣</div>
    <p style="color: #f87171; font-size: 14px; margin: 8px 0 0 0;"><strong>Bahan Peledak</strong></p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #ef4444;">
    <div style="font-size: 20px;">🔥</div>
    <p style="color: #f87171; font-size: 14px; margin: 8px 0 0 0;"><strong>Mudah Terbakar</strong></p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #ef4444;">
    <div style="font-size: 20px;">☁️</div>
    <p style="color: #f87171; font-size: 14px; margin: 8px 0 0 0;"><strong>Gas Bertekanan</strong></p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #ef4444;">
    <div style="font-size: 20px;">☢️</div>
    <p #f87171 style="color:; font-size: 14px; margin: 8px 0 0 0;"><strong>Radioaktif</strong></p>
  </div>
</div>

<h3>Barang Ilegal</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #f87171; font-weight: 600;">🚫 Lihat Daftar Lengkap</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Senjata dan amunisi</li>
      <li>Narkoba dan zat psikotropika</li>
      <li>Barang curian</li>
      <li>Barang bajakan</li>
      <li>Flora dan fauna dilindungi</li>
      <li>Barangselundupan</li>
    </ul>
  </div>
</details>

<h3>Barang Sensitif</h3>

<div style="background: #1e293b; border-left: 4px solid #fbbf24; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #fbbf24;">⚠️ Perlu Perhatian Khusus</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Uang tunai dan surat berharga</li>
    <li>Dokumen identitas penting</li>
    <li>Logam mulia tanpa asuransi</li>
    <li>Makanan mudah busuk</li>
    <li>Tanaman hidup</li>
  </ul>
</div>

<h3>Barang dengan Pembatasan</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">⏰</span> Obat-obatan (perlu izin khusus)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">⏰</span> Alkohol (membutuhkan lisensi)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">⏰</span> Produk tembakau
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">⏰</span> Barang antik dan koleksi
  </li>
</ul>

<h3>Konsekuensi Melanggar Aturan</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155;">
    <div style="font-size: 24px;">⏳</div>
    <p style="color: #f87171; font-size: 14px; margin: 8px 0 0 0;"><strong>Penundaan</strong></p>
    <p style="color: #94a3b8; font-size: 12px; margin: 4px 0 0 0;">Pengiriman ditunda</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155;">
    <div style="font-size: 24px;">🗑️</div>
    <p style="color: #f87171; font-size: 14px; margin: 8px 0 0 0;"><strong>Pemusnahan</strong></p>
    <p style="color: #94a3b8; font-size: 12px; margin: 4px 0 0 0;">Barang dimusnahkan</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155;">
    <div style="font-size: 24px;">💰</div>
    <p style="color: #f87171; font-size: 14px; margin: 8px 0 0 0;"><strong>Denda</strong></p>
    <p style="color: #94a3b8; font-size: 12px; margin: 4px 0 0 0;">Denda hukum</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155;">
    <div style="font-size: 24px;">🔒</div>
    <p style="color: #f87171; font-size: 14px; margin: 8px 0 0 0;"><strong>Tuntutan</strong></p>
    <p style="color: #94a3b8; font-size: 12px; margin: 4px 0 0 0;">Tuntutan pidana</p>
  </div>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #22d3ee 0%, #06b6d4 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">❓ Still Have Questions?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim dengan bertanggung jawab bersama Kirim Cepat. Hubungi kami jika ada pertanyaan tentang kelayakan barang.</p>
  <a href="/admin/help" style="display: inline-block; background: white; color: #22d3ee; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Hubungi Kami</a>
</div>`
  },
  {
    id: 5,
    title: "Cara Menghitung Ongkos Kirim yang Tepat dan Hemat",
    slug: "cara-menghitung-ongkos-kirim-yang-tepat-dan-hemat",
    content: `<h2>Cara Menghitung Ongkos Kirim yang Tepat dan Hemat</h2>

<p>Memahami cara menghitung ongkos kirim membantu Anda menghemat biaya pengiriman. Berikut panduan lengkapnya agar Anda bisa mengirim paket dengan biaya optimal.</p>

<h3>Faktor yang Mempengaruhi Ongkos Kirim</h3>

<!-- Gradient Box -->
<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Tahukah Anda?</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px; margin-bottom: 0;">Ongkos kirim tidak hanya berdasarkan berat, tapi juga volume dan jarak!</p>
</div>

<h3>1. Berat Paket</h3>

<p>Berat actual vs berat volumetrik - kurir akan menggunakan yang lebih besar.</p>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">📖 Apa itu Berat Volumetrik?</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Berat volumetrik dihitung berdasarkan ukuran paket:</p>
    <p style="margin-top: 8px;"><code style="background: #334155; padding: 4px 8px; border-radius: 4px;">Volume (cm³) ÷ 6000 = Berat Volumetrik (kg)</code></p>
  </div>
</details>

<h3>2. Dimensi Paket</h3>

<p>Kotak besar dengan isi ringan akan dikenakan biaya berdasarkan volume.</p>

<h3>3. Jarak Pengiriman</h3>

<p>Semakin jauh tujuan, semakin tinggi biaya pengiriman.</p>

<h3>4. Jenis Layanan</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Reguler</h4>
    <p style="color: #22d3ee; font-size: 14px; margin: 0;">2-5 hari kerja</p>
    <p style="color: #94a3b8; font-size: 12px; margin: 4px 0 0 0;">Harga terjangkau</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px;">⚡</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Express</h4>
    <p style="color: #fbbf24; font-size: 14px; margin: 0;">1-2 hari kerja</p>
    <p style="color: #94a3b8; font-size: 12px; margin: 4px 0 0 0;">30-50% lebih mahal</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px;">🎯</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Same Day</h4>
    <p style="color: #f87171; font-size: 14px; margin: 0;">Hari yang sama</p>
    <p style="color: #94a3b8; font-size: 12px; margin: 4px 0 0 0;">Paling mahal</p>
  </div>
</div>

<h3>5. Asuransi</h3>

<p>Barang berharga tambahan biaya asuransi 0.5-1% dari nilai barang.</p>

<h3>Rumus Perhitungan</h3>

<!-- Code Box -->
<div style="background: #0f172a; padding: 16px; border-radius: 8px; margin: 16px 0; border: 1px solid #334155;">
  <code style="color: #22d3ee; font-family: monospace; font-size: 14px;">
    Biaya = (Berat × Tarif/kg) + Biaya Admin + Asuransi (jika ada)
  </code>
</div>

<h3>Tips Menghemat Ongkos Kirim</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80; font-size: 18px;">✓</span> <strong>Kecilkan ukuran kemasan</strong> semaksimal mungkin
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80; font-size: 18px;">✓</span> <strong>Gabungkan beberapa barang</strong> dalam satu paket
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80; font-size: 18px;">✓</span> <strong>Pilih layanan reguler</strong> jika tidak mendesak
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80; font-size: 18px;">✓</span> <strong>Manfaatkan promo dan diskon</strong> Kirim Cepat
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80; font-size: 18px;">✓</span> <strong>Jadilah member</strong> untuk mendapat harga khusus
  </li>
</ul>

<!-- CTA -->
<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🧮 Hitung Sekarang!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Gunakan kalkulator online Kirim Cepat untuk estimasi biaya akurat sebelum mengirim.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #10b981; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Hitung Ongkir</a>
</div>

<p style="text-align: center; color: #64748b;">Hemat lebih banyak dengan Kirim Cepat - terpercaya dan terjangkau!</p>`
  },
  {
    id: 6,
    title: "Perbedaan Pengiriman Reguler vs Ekspress: Mana yang Lebih Baik?",
    slug: "perbedaan-pengiriman-reguler-vs-ekspress-mana-yang-lebih-baik",
    content: `<h2>Perbedaan Pengiriman Reguler vs Ekspress: Mana yang Lebih Baik?</h2>

<p>Memilih jenis pengiriman yang tepat sangat penting untuk kebutuhan Anda. Berikut perbandingan lengkap antara pengiriman reguler dan ekspress.</p>

<!-- Overview Cards -->
<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin: 24px 0;">
  <div style="background: linear-gradient(135deg, #64748b 0%, #475569 100%); padding: 20px; border-radius: 12px; text-align: center;">
    <div style="font-size: 32px;">📦</div>
    <h3 style="color: white; margin: 12px 0 8px 0;">Reguler</h3>
    <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0;">Hemat & Terpercaya</p>
  </div>
  <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 20px; border-radius: 12px; text-align: center;">
    <div style="font-size: 32px;">⚡</div>
    <h3 style="color: white; margin: 12px 0 8px 0;">Ekspress</h3>
    <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0;">Cepat & Prioritas</p>
  </div>
</div>

<h3>Pengiriman Reguler</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0; background: #1e293b; border-radius: 8px; padding: 16px;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #64748b;">⏱️</span> <strong>Waktu:</strong> 2-5 hari kerja
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">💰</span> <strong>Harga:</strong> Lebih terjangkau
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">📦</span> <strong>Cocok untuk:</strong> Paket tidak mendesak
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #a78bfa;">📍</span> <strong>Tracking:</strong> Tersedia dengan update berkala
  </li>
</ul>

<h3>Pengiriman Ekspress</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0; background: #1e293b; border-radius: 8px; padding: 16px;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #64748b;">⏱️</span> <strong>Waktu:</strong> 1-2 hari kerja
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">💰</span> <strong>Harga:</strong> Lebih mahal 30-50%
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">📦</span> <strong>Cocok untuk:</strong> Paket mendesak
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #a78bfa;">📍</span> <strong>Tracking:</strong> Real-time tracking
  </li>
</ul>

<h3>Perbandingan Tabel</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Aspek</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Reguler</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Ekspress</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Waktu</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">2-5 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">1-2 hari</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Harga</td>
      <td style="padding: 12px; color: #4ade80; border-bottom: 1px solid #334155;">Terjangkau</td>
      <td style="padding: 12px; color: #fbbf24; border-bottom: 1px solid #334155;">Lebih mahal</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Prioritas</td>
      <td style="padding: 12px; color: #64748b; border-bottom: 1px solid #334155;">Rendah</td>
      <td style="padding: 12px; color: #f87171; border-bottom: 1px solid #334155;">Tinggi</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Tracking</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Berkala</td>
      <td style="padding: 12px; color: #22d3ee; border-bottom: 1px solid #334155;">Real-time</td>
    </tr>
  </tbody>
</table>

<h3>Kapan Memilih Yang Mana?</h3>

<!-- Collapsible -->
<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #4ade80; font-weight: 600;">✅ Pilih Reguler Jika:</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Budget terbatas</li>
      <li>Paket tidak mendesak</li>
      <li>Mengirim dalam jumlah banyak</li>
      <li>Bisnis offline/online shop</li>
    </ul>
  </div>
</details>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #fbbf24; font-weight: 600;">⚡ Pilih Ekspress Jika:</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Ada deadline ketat</li>
      <li>Mengirim dokumen penting</li>
      <li>Pelanggan meminta mendesak</li>
      <li>Emergency delivery</li>
    </ul>
  </div>
</details>

<h3>Tips Pilihan Cerdas</h3>

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Strategi Cerdas:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px; margin-bottom: 0;">Gunakan layanan campuran - reguler untuk stok, ekspress untuk pesanan mendesak.</p>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🎯 Pilihan Ada di Tangan Anda!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim pintar dengan Kirim Cepat - pilih layanan yang sesuai kebutuhan Anda.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #0ea5e9; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Sekarang</a>
</div>`
  },
  {
    id: 7,
    title: "Tips Memilih Layanan Kurir yang Terpercaya untuk Bisnis Anda",
    slug: "tips-memilih-layanan-kurir-yang-terpercaya-untuk-bisnis-anda",
    content: `<h2>Tips Memilih Layanan Kurir yang Terpercaya untuk Bisnis Anda</h2>

<p>Memilih kurir yang tepat adalah kunci keberhasilan bisnis online. Berikut panduan lengkapnya untuk membantu Anda membuat keputusan yang tepat.</p>

<h3>Kriteria Pemilihan Kurir</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">🎯</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Keandalan</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Track record pengiriman tepat waktu</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">🌍</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Jangkauan</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Cakupan area pengiriman luas</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">💰</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Harga</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Struktur harga transparan</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">💬</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Customer Service</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Responsif dan profesional</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">🔧</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Teknologi</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Tracking real-time</p>
  </div>
</div>

<h3>1. Keandalan (Reliability)</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Track record pengiriman tepat waktu
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Persentase kerusakan rendah
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Reputasi di industri
  </li>
</ul>

<h3>2. Jangkauan Layanan</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">📍 Lihat Detail</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Cakupan area pengiriman</li>
      <li>Layanan internasional (jika perlu)</li>
      <li>Options delivery (door-to-door, drop-off)</li>
    </ul>
  </div>
</details>

<h3>3. Harga Kompetitif</h3>

<div style="background: #1e293b; border-left: 4px solid #4ade80; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #4ade80;">💰 Hemat untuk Bisnis</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Struktur harga transparan</li>
    <li>Potongan volume untuk bisnis</li>
    <li>Promo dan diskon tersedia</li>
  </ul>
</div>

<h3>4. Layanan Pelanggan</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">📞</span> Responsif dan profesional
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">💬</span> Multiple channel (telp, WA, email)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">🕐</span> Jam operasional luas
  </li>
</ul>

<h3>5. Teknologi</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #a78bfa;">📍</span> Tracking real-time
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #a78bfa;">🔌</span> API integration
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #a78bfa;">🤖</span> Sistem otomatisasi
  </li>
</ul>

<h3>Tips Praktis</h3>

<ol style="color: #cbd5e1; padding-left: 20px; margin: 16px 0;">
  <li style="margin-bottom: 12px;">Coba beberapa kurir untuk <strong style="color: white;">perbandingan</strong></li>
  <li style="margin-bottom: 12px;">Minta <strong style="color: white;">sample agreement</strong></li>
  <li style="margin-bottom: 12px;">Baca <strong style="color: white;">review</strong> dari seller lain</li>
  <li style="margin-bottom: 12px;">Negosiasi <strong style="color: white;">harga</strong> untuk volume besar</li>
  <li style="margin-bottom: 0;">Pilih yang punya CS <strong style="color: white;">berbahasa Indonesia</strong></li>
</ol>

<h3>Red Flags yang Harus Dihindari</h3>

<div style="background: #1e293b; border-left: 4px solid #f87171; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #f87171;">⛔ Waspada!</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Harga terlalu murah dari market</li>
    <li>Tidak ada kontak jelas</li>
    <li>Review buruk di media sosial</li>
    <li>Tidak menyediakan tracking</li>
  </ul>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🤝 Mari Ber合作!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim Cepat hadir sebagai solusi kurir terpercaya untuk bisnis Anda.</p>
  <a href="/admin/help" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Hubungi Kami</a>
</div>`
  },
  {
    id: 8,
    title: "Cara Melindungi Paket Bernilai Tinggi Saat Pengiriman",
    slug: "cara-melindungi-paket-bernilai-tinggi-saat-pengiriman",
    content: `<h2>Cara Melindungi Paket Bernilai Tinggi Saat Pengiriman</h2>

<p>Mengirim barang bernilai tinggi membutuhkan perlindungan ekstra. Berikut panduan lengkapnya agar paket Anda aman sampai tujuan.</p>

<!-- Warning Box -->
<div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">⚠️ Perhatian Khusus!</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px; margin-bottom: 0;">Barang elektronik, perhiasan, dan barang seni memerlukan perlindungan ekstra.</p>
</div>

<h3>Jenis Perlindungan</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">🛡️</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Asuransi</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Perlindungan finansial jika terjadi kerusakan</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Packaging Khusus</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Kotak double-wall dan foam insert</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">⭐</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Layanan Premium</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">White glove service</p>
  </div>
</div>

<h3>1. Asuransi Pengiriman</h3>

<p>Asuransi adalah perlindungan finansial jika terjadi kerusakan atau kehilangan.</p>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">📋 Detail Asuransi</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li><strong>Premi:</strong> 0.5-1% dari nilai barang</li>
      <li><strong>Klaim:</strong> Proses cepat dengan dokumen lengkap</li>
      <li><strong>Coverage:</strong> Nilai penuh barang</li>
    </ul>
  </div>
</details>

<h3>2. Packaging Khusus</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Kotak double-wall untuk perlindungan ekstra
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Custom foam insert
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Shock absorbers
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> Sealed moisture barrier
  </li>
</ul>

<h3>3. Layanan Premium</h3>

<div style="background: #1e293b; border-left: 4px solid #a78bfa; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #a78bfa;">⭐ Premium Service</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>White glove service</li>
    <li>Dedicated courier</li>
    <li>Temperature controlled</li>
    <li>Escort service</li>
  </ul>
</div>

<h3>Langkah-Langkah Perlindungan</h3>

<ol style="color: #cbd5e1; padding-left: 20px; margin: 16px 0;">
  <li style="margin-bottom: 16px;"><strong style="color: white;">📸 Dokumentasi:</strong> Foto barang sebelum dikirim</li>
  <li style="margin-bottom: 16px;"><strong style="color: white;">💵 Valuasi:</strong> Siapkan bukti nilai (invoice, receipt)</li>
  <li style="margin-bottom: 16px;"><strong style="color: white;">🛡️ Asuransi:</strong> Ambil asuransi sesuai nilai barang</li>
  <li style="margin-bottom: 16px;"><strong style="color: white;">📦 Packaging:</strong> Gunakan packing profesional</li>
  <li style="margin-bottom: 0;"><strong style="color: white;">📍 Tracking:</strong> Pantau paket secara aktif</li>
</ol>

<h3>Barang yang Membutuhkan Perlindungan Extra</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">📱</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Electronics</p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">💎</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Perhiasan</p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">🎨</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Barang Seni</p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">📄</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Dokumen Penting</p>
  </div>
  <div style="background: #1e293b; padding: 12px; border-radius: 8px; border: 1px solid #334155; text-align: center;">
    <div style="font-size: 24px;">🎵</div>
    <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">Alat Musik</p>
  </div>
</div>

<h3>Jika Terjadi Masalah</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">📷</span> Foto bukti kerusakan
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">📞</span> Hubungi kurir dalam 24 jam
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">📝</span> Siapkan dokumen klaim
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">✅</span> Ikuti proses klaim hingga selesai
  </li>
</ul>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🛡️ Kirim Aman dengan Kami</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim aman paket berharga Anda bersama Kirim Cepat dengan layanan premium kami!</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #10b981; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket Premium</a>
</div>`
  },
  {
    id: 9,
    title: "Mengapa Tracking Number Penting dalam Pengiriman Paket?",
    slug: "mengapa-tracking-number-penting-dalam-pengiriman-paket",
    content: `<h2>Mengapa Tracking Number Penting dalam Pengiriman Paket?</h2>

<p>Tracking number adalah identitas unik paket Anda. Berikut mengapa sangat penting untuk pengiriman современный.</p>

<h3>Apa Itu Tracking Number?</h3>

<p>Nomor unik yang diberikan untuk setiap paket, berisi informasi tentang:</p>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">📍</span> Asal pengiriman
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">🏁</span> Tujuan akhir
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">📊</span> Status pengiriman
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">🗺️</span> Riwayat lokasi
  </li>
</ul>

<h3>Manfaat Tracking Number</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">🔍</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Transparansi</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Pantau status paket secara real-time</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">✅</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Akuntabilitas</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Setiap perpindahan tercatat</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">💚</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Kepercayaan</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Pelanggan merasa tenang</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 28px;">⚡</div>
    <h4 style="color: #f1f5f9; margin: 12px 0 8px 0;">Efisiensi</h4>
    <p style="color: #94a3b8; font-size: 13px; margin: 0;">Bisa info akurat ke pelanggan</p>
  </div>
</div>

<!-- Gradient Box -->
<div style="background: linear-gradient(135deg, #22d3ee 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Manfaat Utama:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px; margin-bottom: 0;">Bisa digunakan sebagai bukti jika terjadi sengketa!</p>
</div>

<h3>Cara Menggunakan Tracking Number</h3>

<ol style="color: #cbd5e1; padding-left: 20px; margin: 16px 0; background: #1e293b; border-radius: 8px; padding: 16px 16px 16px 36px;">
  <li style="margin-bottom: 12px;">Simpan nomor resi dengan aman</li>
  <li style="margin-bottom: 12px;">Masukkan di website/aplikasi kurir</li>
  <li style="margin-bottom: 12px;">Pantau status secara berkala</li>
  <li style="margin-bottom: 0;">Terima notifikasi update</li>
</ol>

<h3>Informasi dari Tracking</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">📋 Lihat Semua Status</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Pick-up request submitted</li>
      <li>Package picked up</li>
      <li>In transit to destination</li>
      <li>Arrived at sorting facility</li>
      <li>Out for delivery</li>
      <li>Delivered ✓</li>
    </ul>
  </div>
</details>

<h3>Tips Menggunakan Tracking</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Share tracking number ke penerima
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Cek berkala untuk update
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Hubungi CS jika ada kejanggalan
  </li>
  <li style="padding: 10px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Gunakan notifikasi otomatis
  </li>
</ul>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">📍 Nikmati Transparansi Penuh</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Dengan tracking lengkap dari Kirim Cepat, Anda selalu tahu posisi paket Anda!</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #0ea5e9; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket</a>
</div>`
  },
  {
    id: 10,
    title: "Cara Menghindari Penundaan Pengiriman Paket Anda",
    slug: "cara-menghindari-penundaan-pengiriman-paket-anda",
    content: `<h2>Cara Menghindari Penundaan Pengiriman Paket Anda</h2>

<p>Keterlambatan pengiriman bisa dihindari! Berikut panduan lengkapnya agar paket Anda selalu tepat waktu.</p>

<h3>Penyebab Umum Keterlambatan</h3>

<!-- Grid Cards -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #f87171;">
    <div style="font-size: 24px;">📍</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Alamat Tidak Lengkap</h4>
    </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #f87171;">
    <div style="font-size: 24px;">❌</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Info Penerima Salah</h4>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #f87171;">
    <div style="font-size: 24px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Pengemasan Tidak Tepat</h4>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #fbbf24;">
    <div style="font-size: 24px;">🌧️</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Cuaca Buruk</h4>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #fbbf24;">
    <div style="font-size: 24px;">📈</div>
    <h4 style="color: #f1f5f9; margin: 8px 0;">Volume Tinggi</h4>
  </div>
</div>

<h3>1. Verifikasi Alamat</h3>

<p>Pastikan alamat lengkap dengan patokan yang jelas.</p>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Pastikan alamat lengkap dengan patokan
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Tambahkan kode pos dengan benar
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Konfirmasikan nomor telepon aktif
  </li>
</ul>

<h3>2. Kemas dengan Benar</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">📦 Tips Pengemasan</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Gunakan kemasan yang kokoh</li>
      <li>Label tidak mudah rusak</li>
      <li>Tambahkan label cadangan</li>
    </ul>
  </div>
</details>

<h3>3. Pilih Waktu yang Tepat</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">⏰</span> Hindari pengiriman menjelang holidays
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">⏰</span> Kirim lebih awal untuk deadline
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #fbbf24;">⏰</span> Gunakan layanan ekspress jika mendesak
  </li>
</ul>

<h3>4. Siapkan Dokumen</h3>

<!-- Highlight Box -->
<div style="background: #1e293b; border-left: 4px solid #22d3ee; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #22d3ee;">📄 Dokumen yang Diperlukan:</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Invoice dan packing list</li>
    <li>Dokumen ekspor/impor jika perlu</li>
    <li>Surat izin khusus (jika diperlukan)</li>
  </ul>
</div>

<h3>Jika Sudah Terlambat</h3>

<ol style="color: #cbd5e1; padding-left: 20px; margin: 16px 0;">
  <li style="margin-bottom: 12px;">Cek status tracking online</li>
  <li style="margin-bottom: 12px;">Hubungi customer service</li>
  <li style="margin-bottom: 12px;">Konfirmasi dengan penerima</li>
  <li style="margin-bottom: 0;">Ajukan klaim jika diperlukan</li>
</ol>

<h3>Layanan Kirim Cepat</h3>

<!-- Gradient Box -->
<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💚 Komitmen Kami:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px; margin-bottom: 0;">Dengan jaringan luas dan sistem modern, Kirim Cepat meminimalkan keterlambatan untuk pengiriman terbaik Anda.</p>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<!-- CTA -->
<div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">⏱️ Kirim Tepat Waktu!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim tepat waktu, tanpa khawatir bersama Kirim Cepat!</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #f59e0b; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Sekarang</a>
</div>`
  }
]

async function main() {
  console.log('🚀 Starting bulk blog content update...')

  let updated = 0
  let failed = 0

  for (const article of articlesContent) {
    try {
      const post = await prisma.blogPost.findUnique({
        where: { id: article.id }
      })

      if (!post) {
        console.log(`⚠️ Article ID ${article.id} not found`)
        failed++
        continue
      }

      await prisma.blogPost.update({
        where: { id: article.id },
        data: {
          content: article.content,
          title: article.title,
          slug: article.slug
        }
      })

      console.log(`✅ Updated: ${article.title}`)
      updated++
    } catch (error) {
      console.error(`❌ Error updating article ID ${article.id}:`, error)
      failed++
    }
  }

  console.log(`\n📊 Summary:`)
  console.log(`   ✅ Updated: ${updated} articles`)
  console.log(`   ❌ Failed: ${failed} articles`)
}

main()
  .catch((e) => {
    console.error('❌ Error during update:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
