/**
 * Script untuk mengupdate konten blog posts ID 11-20
 * Membuat konten lebih interaktif dengan HTML elements
 * 
 * Cara menjalankan:
 * npx tsx prisma/update-all-blog-content.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Article 11: Same-Day Delivery
const article11 = {
  content: `<h2>Layanan Same-Day Delivery: Solusi Pengiriman Instan yang Anda butuhkan</h2>

<p>Dalam dunia yang serba cepat ini, kebutuhan pengiriman paket dengan waktu tempuh instan semakin meningkat. Baik untuk kebutuhan bisnis maupun pribadi, layanan same-day delivery dari Kirim Cepat hadir sebagai solusi tepat untuk Anda yang membutuhkan paket sampai di hari yang sama.</p>

<h3>Apa Itu Same-Day Delivery?</h3>

<p>Same-day delivery adalah layanan pengiriman paket yang dijamin sampai di hari yang sama dengan hari pengiriman. Berbeda dengan layanan reguler yang memerlukan waktu 2-5 hari kerja, layanan ini memastikan paket Anda sampai kepada penerima dalam hitungan jam.</p>

<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Tips Pro:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Pemesanan same-day delivery sebelum jam 12 siang akan meningkatkan kemungkinan paket sampai di sore hari yang sama.</p>
</div>

<h3>Keunggulan Layanan Same-Day Delivery Kirim Cepat</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">⚡</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Cepat</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Paket sampai di hari yang sama</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🛡️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Aman</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Perlindungan asuransi included</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📍</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Terlacak</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Real-time tracking GPS</p>
  </div>
</div>

<h3>Siapa yang Membutuhkan Same-Day Delivery?</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Bisnis Online</strong> - Untuk memenuhi ekspektasi pelanggan yang ingin terima barang hari ini
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Dokumen Urgent</strong> - Kontrak, proposal, atau dokumen penting lainnya
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Hadiah Spesial</strong> - Ulang tahun, anniversary, atau momen istimewa lainnya
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Kebutuhan Medis</strong> - Obat-obatan atau alat kesehatan urgent
  </li>
</ul>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">🛡️ Syarat dan Ketentuan Same-Day Delivery</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Untuk menikmati layanan same-day delivery, pastikan:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Pemesanan dilakukan sebelum jam cutoff (biasanya jam 10-11 pagi)</li>
      <li>Alamat pickup dan delivery berada dalam area cakupan layanan</li>
      <li>Paket tidak melebihi berat dan dimensi yang diizinkan</li>
      <li>Tidak termasuk kategori barang berbahaya atau terlarang</li>
    </ul>
  </div>
</details>

<h3>Perbandingan Layanan Pengiriman</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Layanan</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Waktu</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Harga</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Best For</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Same Day</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Hari yang sama</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Tertinggi</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Urgent documents</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Express</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">1-2 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Menengah</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">E-commerce</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Reguler</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">2-5 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terjangkau</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Non-urgent</td>
    </tr>
  </tbody>
</table>

<div style="background: #1e293b; border-left: 4px solid #22d3ee; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #22d3ee;">📝 Catatan Penting:</strong>
  <p style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0;">Area cakupan same-day delivery mungkin terbatas di beberapa wilayah. Hubungi customer service kami untuk memastikan layanan tersedia di area Anda.</p>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">⚡ Perlu Pengiriman Hari Ini?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Nikmati layanan same-day delivery dari Kirim Cepat dengan jaminan tiba di hari yang sama.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket Sekarang</a>
</div>

<p style="text-align: center; color: #64748b;">Kirim Cepat - Solusi pengiriman instan yang terpercaya</p>`,
  seoTitle: 'Layanan Same-Day Delivery: Pengiriman Instan Terpercaya | Kirim Cepat',
  seoDescription: 'Pelajari semua tentang layanan same-day delivery dari Kirim Cepat. Pengiriman paket dijamin sampai di hari yang sama dengan layanan cepat dan aman.',
  seoKeywords: 'same day delivery, pengiriman hari ini, kurir instan, kirim cepat, ekspedisi cepat'
}

// Article 12: Pengiriman Internasional
const article12 = {
  content: `<h2>Pengiriman Internasional: Lebih Mudah Than You Think!</h2>

<p>Banyak orang beranggapan bahwa pengiriman paket ke luar negeri itu rumit dan mahal. Faktanya, dengan layanan yang tepat, pengiriman internasional bisa semudah mengirim paket dalam negeri. Kirim Cepat hadir untuk membuat pengiriman internasional menjadi lebih mudah dan terjangkau bagi Anda.</p>

<h3>Mengapa Memilih Pengiriman Internasional?</h3>

<p>Dalam era globalisasi, kebutuhan mengirim barang ke luar negeri semakin beragam - dari produk bisnis, hadiah keluarga, hingga dokumen penting. Memahami opsi pengiriman internasional akan membantu Anda membuat keputusan yang tepat.</p>

<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">🌍 Fakta Menarik:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Indonesia memiliki lebih dari 17.000 pulau, tetapi Kirim Cepat dapat mengirim ke lebih dari 200 negara di seluruh dunia!</p>
</div>

<h3>Jenis Layanan Pengiriman Internasional</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">✈️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Air Freight</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Terbang langsung ke tujuan. Waktu: 3-7 hari kerja</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🚢</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Sea Freight</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Lebih hemat untuk paket besar. Waktu: 14-30 hari</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Courier Express</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Door-to-door service. Waktu: 2-5 hari kerja</p>
  </div>
</div>

<h3>Dokumen yang Diperlukan untuk Pengiriman Internasional</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Invoice Komersial</strong> - Dokumen nilai barang untuk bea cukai
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Packing List</strong> - Detail isi paket dan spesifikasi
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>SIUP/NIB</strong> - Untuk pengiriman bisnis (jika diperlukan)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>NPWP</strong> - Untuk clearance bea cukai
  </li>
</ul>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #f87171; font-weight: 600;">🚫 Barang yang Tidak Boleh Dikirim ke Luar Negeri</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Pastikan paket Anda tidak berisi barang-barang berikut:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Senjata, amunisi, dan bahan peledak</li>
      <li>Narkoba dan zat psikotropika</li>
      <li>Barang mudah terbakar (aerosol, pemantik)</li>
      <li>Makanan segar yang mudah busuk</li>
      <li>Flora dan fauna dilindungi</li>
      <li>Obat-obatan tanpa resep resmi</li>
      <li>Barang-barang yang melanggar hak kekayaan intelektual</li>
    </ul>
  </div>
</details>

<h3>Perhitungan Biaya Pengiriman Internasional</h3>

<div style="background: #1e293b; border-left: 4px solid #fbbf24; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #fbbf24;">💰 Info Biaya:</strong>
  <p style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0;">Biaya pengiriman internasional dihitung berdasarkan berat aktual atau volumetric, mana yang lebih besar. Rumus volumetric: (Panjang x Lebar x Tinggi) / 5000.</p>
</div>

<h3>Negara Tujuan Populer</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Negara</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Waktu Estimasi</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Catatan</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Singapura</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">2-3 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terdekat & termurah</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Malaysia</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">3-4 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Banyak pilihan layanan</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">USA</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">5-7 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Popular destination</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">China</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">4-6 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Produk elektronik</td>
    </tr>
  </tbody>
</table>

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🌏 Kirim ke Seluruh Dunia!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Nikmati pengiriman internasional yang mudah, aman, dan terjangkau bersama Kirim Cepat.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Mulai Pengiriman Internasional</a>
</div>`,
  seoTitle: 'Pengiriman Internasional: Mudah dan Terjangkau | Kirim Cepat',
  seoDescription: 'Kirim paket ke luar negeri dengan mudah. Pelajari tips pengiriman internasional, biaya, dan layanan terbaik dari Kirim Cepat.',
  seoKeywords: 'pengiriman internasional, kurir luar negeri, ekspedisi internasional, kirim ke luar negeri, air freight, sea freight'
}

// Article 13: Perbedaan Kurir Darat, Laut, Udara
const article13 = {
  content: `<h2>Apa Perbedaan Kurir Darat, Laut, dan Udara? Panduan Lengkap Memilih Layanan Pengiriman</h2>

<p>Ketika berbicara tentang pengiriman paket, banyak orang mungkin tidak menyadari bahwa ada berbagai jenis layanan kurir dengan karakteristik yang berbeda-beda. Memahami perbedaan antara kurir darat, laut, dan udara akan membantu Anda memilih layanan yang paling sesuai dengan kebutuhan.</p>

<h3>Mengenal Tiga Jenis Utama Pengiriman</h3>

<p>Setiap jenis pengiriman memiliki keunggulan dan kelemahan masing-masing. Pemilihan yang tepat akan menghemat waktu dan biaya, sekaligus memastikan paket sampai dengan aman.</p>

<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Tips Pro:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Untuk jarak jauh, kombinasi udara dan darat sering menjadi solusi terbaik - udara untuk kecepatan, darat untuk distribusi akhir.</p>
</div>

<h3>1. Kurir Darat (Ground Courier)</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🚛</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Truk Box</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Kapasitas besar, untuk paket banyak</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🚚</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Pickup</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Fleksibel untuk area operasional</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏍️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Motor</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Cepat untuk area kota</p>
  </div>
</div>

<h4>Kelebihan Kurir Darat:</h4>
<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Biaya paling terjangkau dibandingkan moda lain
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Mampu mengangkut paket dalam jumlah besar
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Lebih ramah lingkungan (lebih sedikit emisi per paket)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Door-to-door service yang luas jangkauannya
  </li>
</ul>

<h4>Kekurangan:</h4>
<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">✗</span> Waktu tempuh lebih lama
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">✗</span> Terganggu kondisi cuaca buruk
  </li>
</ul>

<h3>2. Kurir Laut (Sea Courier)</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🚢</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Kargo Kontainer</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Untuk pengiriman skala besar</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">⚓</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Roro (Roll-on/Roll-off)</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Kendaraan dan mesin berat</p>
  </div>
</div>

<h4>Kelebihan Kurir Laut:</h4>
<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Biaya termurah untuk volume besar
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Mampu mengangkut barang Oversized
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Kapasitas tak terbatas
  </li>
</ul>

<h4>Kekurangan:</h4>
<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">✗</span> Waktu tempuh paling lama (minggu-bulan)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">✗</span> Perlu akses ke pelabuhan
  </li>
</ul>

<h3>3. Kurir Udara (Air Courier)</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">✈️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Cargo Airlines</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Untuk paket besar via kargo</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Express Courier</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Door-to-door dengan tracking</p>
  </div>
</div>

<h4>Kelebihan Kurir Udara:</h4>
<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Waktu tempuh tercepat
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Keamanan paket lebih terjamin
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Jarang mengalami kerusakan (karena handling minimal)
  </li>
</ul>

<h4>Kekurangan:</h4>
<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">✗</span> Biaya paling mahal
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #f87171;">✗</span> Pembatasan berat dan dimensi ketat
  </li>
</ul>

<h3>Perbandingan Lengkap</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Aspek</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Darat</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Laut</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Udara</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Kecepatan</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Sedang</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Lambat</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Cepat</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Biaya</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terjangkau</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Murah</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Mahal</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Kapasitas</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Besar</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Sangat Besar</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terbatas</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Best For</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Dalam negeri</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Barang berat/besar</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Urgent items</td>
    </tr>
  </tbody>
</table>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">💡 Kapan Memilih Mana?</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p><strong>Darat:</strong> Untuk pengiriman dalam negeri yang tidak mendesak, dengan anggaran terbatas.</p>
    <p><strong>Laut:</strong> Untuk pengiriman barang berat, besar, atau volume banyak ke luar negeri.</p>
    <p><strong>Udara:</strong> Untuk dokumen urgent, barang ringan bernilai tinggi, atau pengiriman internasional mendesak.</p>
  </div>
</details>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🚚 Butuh Bantuan Memilih?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Tim Kirim Cepat siap membantu Anda memilih layanan pengiriman yang paling sesuai.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket Sekarang</a>
</div>`,
  seoTitle: 'Perbedaan Kurir Darat, Laut, dan Udara: Panduan Lengkap | Kirim Cepat',
  seoDescription: 'Pelajari perbedaan kurir darat, laut, dan udara. Temukan panduan memilih layanan pengiriman yang tepat sesuai kebutuhan.',
  seoKeywords: 'kurir darat, kurir laut, kurir udara, perbedaan pengiriman, pilihan layanan kurir'
}

// Article 14: Pick-Up Service
const article14 = {
  content: `<h2>Layanan Pick-Up: Kemudahan Tanpa Harus ke Kantor Kurir</h2>

<p>Siapa bilang mengirim paket harus selalu ke kantor kurir? Dengan layanan pick-up dari Kirim Cepat, kurir akan datang langsung ke lokasi Anda untuk mengambil paket. Ini adalah solusi sempurna untuk Anda yang memiliki jadwal sibuk atau mengirim paket dalam jumlah besar.</p>

<h3>Apa Itu Layanan Pick-Up?</h3>

<p>Layanan pick-up adalah fitur di mana kurir Kirim Cepat akan mengunjungi lokasi Anda untuk mengambil paket yang akan dikirim. Anda tidak perlu repot-repot datang ke kantor kurir - cukup hubungi kami, dan kurir akan datang ke alamat Anda.</p>

<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">🎯 Keunggulan Utama:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Layanan pick-up gratis untuk pengirman dalam jumlah tertentu! Hemat waktu dan tenaga Anda.</p>
</div>

<h3>Siapa yang Membutuhkan Layanan Pick-Up?</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏪</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Toko Online</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Tidak sempat ke kurir? Kami yang datang</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏠</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Usaha Rumahan</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Pengiriman dari rumah tanpa keluar</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏢</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Kantor</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Kirim dokumen tanpa mengganggu kerja</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Batch Shipping</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Kirim banyak paket sekaligus</p>
  </div>
</div>

<h3>Cara Memesan Layanan Pick-Up</h3>

<ol style="margin: 16px 0; padding-left: 20px; color: #cbd5e1;">
  <li style="padding: 8px 0;"><strong>Hubungi Kami</strong> - Via WhatsApp, telepon, atau aplikasi Kirim Cepat</li>
  <li style="padding: 8px 0;"><strong>Informasikan Detail</strong> - Alamat pickup, jumlah paket, dan waktu yang diinginkan</li>
  <li style="padding: 8px 0;"><strong>Tunggu Kurir</strong> - Kurir akan tiba sesuai jadwal yang disepakati</li>
  <li style="padding: 8px 0;"><strong>Serahkan Paket</strong> - Kurir akan memeriksa dan menerima paket Anda</li>
</ol>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">🛡️ Persiapan Sebelum Pick-Up</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Untuk memastikan pick-up berjalan lancar, persiapkan:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Paket sudah dikemas dengan rapi dan aman</li>
      <li>Label alamat sudah terpasang dengan jelas</li>
      <li>Invoice atau dokumen pengiriman sudah disiapkan</li>
      <li>Siapkan informasi penerima (nama, alamat, telepon)</li>
      <li>Uang tunai atau metode pembayaran lain (jika ada biaya pick-up)</li>
    </ul>
  </div>
</details>

<h3>Jenis Layanan Pick-Up</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Layanan</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Deskripsi</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Biaya</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Pick-Up Reguler</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Kurir datang di jam operasional</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Gratis (min. 3 paket)</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Pick-Up Same-Day</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Pick-up dan pengiriman hari ini</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 5.000,-</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Pick-Up Terjadwal</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Waktu pick-up sesuai keinginan Anda</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 3.000,-</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Pick-Up VIP</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Kurir prioritas dengan packing assistance</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 10.000,-</td>
    </tr>
  </tbody>
</table>

<div style="background: #1e293b; border-left: 4px solid #fbbf24; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #fbbf24;">💡 Tips Agar Pick-Up Lancar:</strong>
  <p style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0;">Pastikan seseorang ada di lokasi pada waktu yang disepakati. Jika tidak ada yang bisa menerima, hubungi kami minimal 1 jam sebelum jadwal untuk reschedule.</p>
</div>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Hemat Waktu</strong> - Tidak perlu antri di kantor kurir
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Praktis</strong> - Kurir datang ke lokasi Anda
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Gratis</strong> - Gratis untuk pengiriman dalam jumlah tertentu
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Fleksibel</strong> - Bisa jadwalkan waktu yang diinginkan
  </li>
</ul>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">📞 Pesan Pick-Up Sekarang!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Nikmati kemudahan layanan pick-up dari Kirim Cepat. Kurir kami siap datang ke lokasi Anda.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Pesan Layanan Pick-Up</a>
</div>`,
  seoTitle: 'Layanan Pick-Up: Kemudahan Tanpa ke Kantor Kurir | Kirim Cepat',
  seoDescription: 'Nikmati layanan pick-up gratis dari Kirim Cepat. Kurir akan datang ke lokasi Anda untuk mengambil paket. Praktis dan hemat waktu!',
  seoKeywords: 'layanan pick up, ambil paket ke rumah, kurir jemput, jadwal pick up kirim'
}

// Article 15: Paket Besar / Oversized
const article15 = {
  content: `<h2>Pengiriman Paket Besar: Solusi Komprehensif untuk Barang Oversized</h2>

<p>Mengirim barang besar dan berat? Jangan khawatir! Kirim Cepat memiliki layanan khusus untuk pengiriman paket oversized yang tidak bisa dikirim melalui layanan kurir regular. Dari furniture hingga peralatan industri, kami siap mengantar ke seluruh Indonesia.</p>

<h3>Apa Itu Paket Oversized?</h3>

<p>Paket oversized adalah pengiriman barang yang melebihi batas dimensi atau berat standar layanan kurir regular. Setiap kurir memiliki batasan berbeda, tetapi secara umum barang dianggap oversized jika:</p>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">📐</span> <strong>Berat</strong> - Melebihi 30-50 kg per kolli
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">📏</span> <strong>Dimensi</strong> - Panjang + Lebar + Tinggi > 300 cm
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">🔲</span> <strong>Bentuk</strong> - Tidak muat dalam kotak standar
  </li>
</ul>

<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Tips Pro:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Sebelum mengirim, ukur dan timbang paket Anda dengan tepat. Ini akan membantu kami menyediakan kendaraan dan sumber daya yang sesuai.</p>
</div>

<h3>Jenis Barang Oversized yang Umum Dikirim</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🛋️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Furniture</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Sofa, lemari, meja, kursi</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📺</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Elektronik</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">TV, AC, mesin cuci besar</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏗️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Material Bangunan</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Besi, kayu, genteng</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">⚙️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Peralatan Industri</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Mesin, generator, pompa</p>
  </div>
</div>

<h3>Layanan Pengiriman Paket Besar</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Layanan</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Kapasitas</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Waktu</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Best For</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Pickup Box</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">100-500 kg</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">3-7 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Furniture rumah</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">CD (Colt Diesel)</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">1-2 ton</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">2-5 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Usaha kecil-menengah</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Fuso</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">5-8 ton</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">2-5 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Barang banyak</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Trailer</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">20+ ton</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">5-10 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Proyek besar</td>
    </tr>
  </tbody>
</table>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #f87171; font-weight: 600;">⚠️ Tips Keamanan Pengiriman Oversized</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Barang besar membutuhkan penanganan khusus:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Gunakan packing kayu (crate) untuk perlindungan ekstra</li>
      <li>Bubble wrap semua permukaan yang rentan rusak</li>
      <li>Pad semua sudut dan tepi</li>
      <li>Tandai dengan "FRAGILE" atau "HALUS"</li>
      <li>Pertimbangkan asuransi untuk barang bernilai tinggi</li>
      <li>Ambil foto kondisi paket sebelum pengiriman</li>
    </ul>
  </div>
</details>

<h3>Proses Pengiriman Paket Besar</h3>

<ol style="margin: 16px 0; padding-left: 20px; color: #cbd5e1;">
  <li style="padding: 8px 0;"><strong>Survey & Quote</strong> - Kami survey barang dan berikan harga penawaran</li>
  <li style="padding: 8px 0;"><strong>Packing</strong> - Pengemasan profesional sesuai standar</li>
  <li style="padding: 8px 0;"><strong>Pick-Up</strong> - Pengambilan barang dari lokasi Anda</li>
  <li style="padding: 8px 0;"><strong>Pengiriman</strong> - Transportasi dengan kendaraan sesuai kapasitas</li>
  <li style="padding: 8px 0;"><strong>Delivery</strong> - Pengantaran ke alamat tujuan</li>
</ol>

<div style="background: #1e293b; border-left: 4px solid #22d3ee; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #22d3ee;">📝 Catatan Penting:</strong>
  <p style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0;">Untuk pengiriman oversized, kami sarankan melakukan survey terlebih dahulu. Hubungi tim kami untuk konsultasi gratis!</p>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">📦 Punya Barang Besar?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim Cepat siap mengantar barang oversized Anda dengan aman ke seluruh Indonesia.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket Besar Sekarang</a>
</div>`,
  seoTitle: 'Pengiriman Paket Besar & Oversized: Solusi Lengkap | Kirim Cepat',
  seoDescription: 'Nikmati pengiriman paket besar dan oversized ke seluruh Indonesia. Furniture, elektronik, hingga peralatan industri - semua bisa dikirim dengan aman.',
  seoKeywords: 'kirim barang besar, pengiriman oversized, kirim furniture, kirim tv, ekspedisi barang berat'
}

// Article 16: Kurir Motor vs Mobil
const article16 = {
  content: `<h2>Kurir Motor vs Kurir Mobil: Kapan Harus Memilih?</h2>

<p>Ketika membutuhkan pengiriman jarak dekat dalam kota, pertanyaan yang sering muncul adalah: harus memilih kurir motor atau kurir mobil? Masing-masing memiliki keunggulan yang berbeda. Mari kita bahas secara lengkap!</p>

<h3>Memahami Perbedaan Dasar</h3>

<p>Pemilihan antara kurir motor dan mobil bukan sekadar masalah preferensi, tetapi harus disesuaikan dengan karakteristik paket, jarak, dan kondisi lapangan. Pemahaman yang tepat akan membantu Anda menghemat biaya dan waktu.</p>

<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">🎯 Fakta Penting:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Kurir motor lebih cepat sampai dalam kota karena dapat melewati macet dan jalur sempit. Namun, kurir mobil lebih aman untuk barang banyak dan berharga.</p>
</div>

<h3>Kelebihan Kurir Motor</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏍️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Cepat dalam Kota</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Mudah melewati kemacetan dan padat lalu lintas</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">💰</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Biaya Murah</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Bahan bakar lebih hemat, biaya operasional rendah</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🛣️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Fleksibel</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Bisa ke gang kecil dan area terbatas</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">⚡</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Responsif</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Mudah dimobilisasi untuk banyak tujuan</p>
  </div>
</div>

<h3>Kelebihan Kurir Mobil</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🚗</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Kapasitas Besar</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Muat banyak paket sekaligus</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🛡️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Aman</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Paket terlindung dari cuaca</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Besar & Berat</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Muat barang oversized</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🌧️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">All Weather</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Terlindung hujan dan panas</p>
  </div>
</div>

<h3>Kapan Memilih Kurir Motor?</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Paket kecil dan ringan (max 10 kg)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Pengiriman dalam radius 15 km
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Waktu sangat mendesak
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Budget terbatas
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Area dengan jalan sempit/macet
  </li>
</ul>

<h3>Kapan Memilih Kurir Mobil?</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Paket banyak (lebih dari 5 kolli)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Berat total lebih dari 20 kg
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Barang berharga tinggi
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Perlu perlindungan ekstra dari cuaca
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Pengiriman ke beberapa tujuan sekaligus
  </li>
</ul>

<h3>Perbandingan Lengkap</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Aspek</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Kurir Motor</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Kurir Mobil</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Kecepatan</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Lebih cepat (dalam kota)</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Sedang</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Kapasitas</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">5-15 kg</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">50-500 kg</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Biaya</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;"> Lebih hemat</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Lebih tinggi</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Fleksibilitas</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Sangat fleksibel</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terbatas</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Keamanan</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terbuka</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Tertutup</td>
    </tr>
  </tbody>
</table>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">💡 Rekomendasi Kirim Cepat</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Tidak perlu bingung! Di Kirim Cepat, sistem akan secara otomatis merekomendasikan jenis kurir yang paling sesuai berdasarkan:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Berat dan dimensi paket</li>
      <li>Jarak pengiriman</li>
      <li>Tingkat urgensi</li>
      <li>Jenis barang</li>
    </ul>
  </div>
</details>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🚚 Butuh Pengiriman Dalam Kota?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim Cepat menyediakan kurir motor dan mobil. Sistem kami akan memilih yang terbaik untuk Anda!</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Paket Sekarang</a>
</div>`,
  seoTitle: 'Kurir Motor vs Kurir Mobil: Kapan Harus Memilih? | Kirim Cepat',
  seoDescription: 'Pelajari kapan harus memilih kurir motor atau mobil. Panduan lengkap untuk pengiriman dalam kota yang efisien dan hemat biaya.',
  seoKeywords: 'kurir motor, kurir mobil, pengiriman dalam kota, pilih kurir, kirim paket'
}

// Article 17: COD Service
const article17 = {
  content: `<h2>Layanan COD (Cash on Delivery): Aman dan Praktis untuk Penjual dan Pembeli</h2>

<p>Layanan COD atau Cash on Delivery menjadi salah satu metode pembayaran paling populer dalam transaksi online. Dengan COD, pembayaran dilakukan saat paket diterima oleh pembeli. Ini memberikan keamanan bagi kedua belah pihak - penjual yakin barang akan sampai, sementara pembeli bisa membayar setelah menerima barang.</p>

<h3>Apa Itu Layanan COD?</h3>

<p>COD adalah sistem pembayaran di mana pembayaran dilakukan secara tunai saat paket diterima oleh pembeli. Tidak seperti pembayaran online yang dilakukan di awal, COD memungkinkan pembeli untuk melihat dan memeriksa barang terlebih dahulu sebelum membayar.</p>

<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💰 Keuntungan Utama:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">COD meningkatkan conversion rate hingga 30% karena pembeli tidak perlu khawatir tentang keamanan pembayaran online.</p>
</div>

<h3>Siapa yang Harus Menggunakan Layanan COD?</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🛍️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Toko Online Baru</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Belum punya rekam payment gateway</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">👥</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Target Pelanggan</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Yang belum familiar online payment</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🎁</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Kado/Hadiah</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Pembeli di lokasi berbeda</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📱</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Pre-order</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Barang inden atau custom</p>
  </div>
</div>

<h3>Kelebihan Layanan COD</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Keamanan Transaksi</strong> - Pembeli membayar setelah terima barang
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Meningkatkan Penjualan</strong> - Lebih banyak yang mau beli tanpa perlu transfer dulu
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Tanpa Biaya Admin</strong> - Tidak ada fees payment gateway
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Cakupan Luas</strong> - Bisa menjangkau area tanpa banking access
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Trust Building</strong> - Membangun kepercayaan dengan pelanggan baru
  </li>
</ul>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #f87171; font-weight: 600;">⚠️ Risiko dan Cara Mengatasinya</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Meskipun menguntungkan, COD juga memiliki risiko:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li><strong>Penolakan paket</strong> - Minimize dengan deskripsi produk yang jelas</li>
      <li><strong>Pembatalan</strong> - Gunakan sistem deposit untuk nominal besar</li>
      <li><strong>Penipuan</strong> - Verifikasi identitas penerima dengan telpon</li>
      <li><strong>Keterlambatan pembayaran</strong> - Dana dicairkan setelah konfirmasi receipt</li>
    </ul>
  </div>
</details>

<h3>Biaya Layanan COD</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Nominal Transaksi</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Biaya COD</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Catatan</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">< Rp 100.000</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 2.500</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Min. transaksi</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 100.000 - Rp 500.000</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 5.000</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Populer</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 500.000 - Rp 1.000.000</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rp 7.500</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Best seller</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">> Rp 1.000.000</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">1% dari nilai</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Premium items</td>
    </tr>
  </tbody>
</table>

<div style="background: #1e293b; border-left: 4px solid #fbbf24; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #fbbf24;">💡 Tips Sukses COD:</strong>
  <p style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0;">Selalu hubungi pembeli sebelum pengiriman untuk konfirmasi. Ini mengurangi risiko penolakan hingga 70%!</p>
</div>

<h3>Proses Layanan COD Kirim Cepat</h3>

<ol style="margin: 16px 0; padding-left: 20px; color: #cbd5e1;">
  <li style="padding: 8px 0;"><strong>Pemesanan</strong> - Penjualinput order dengan metode COD</li>
  <li style="padding: 8px 0;"><strong>Pick-Up</strong> - Kurir mengambil paket dari penjual</li>
  <li style="padding: 8px 0;"><strong>Pengiriman</strong> - Kurir mengantar ke alamat pembeli</li>
  <li style="padding: 8px 0;"><strong>Pembayaran</strong> - Pembeli membayar secara tunai ke kurir</li>
  <li style="padding: 8px 0;"><strong>Settlement</strong> - Dana ditransfer ke rekening penjual</li>
</ol>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">💵 Aktifkan Layanan COD Sekarang!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Tingkatkan penjualan online Anda dengan layanan COD dari Kirim Cepat.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Aktifkan COD</a>
</div>`,
  seoTitle: 'Layanan COD (Cash on Delivery): Aman dan Praktis | Kirim Cepat',
  seoDescription: 'Pelajari semua tentang layanan COD untuk bisnis online Anda. Keuntungan, biaya, dan tips menggunakan COD dengan aman.',
  seoKeywords: 'COD, cash on delivery, bayar saat terima, layanan cod, cod kurir'
}

// Article 18: Pengiriman Fragil
const article18 = {
  content: `<h2>Pengiriman Fragil: Handling Khusus untuk Barang Rapuh</h2>

<p>Mengirim barang rapuh seperti kaca, keramik, elektronik, atau艺术品 membutuhkan penanganan khusus. Di Kirim Cepat, kami memahami bahwa barang-barang ini memerlukan perlindungan ekstra agar sampai di tangan penerima dalam kondisi sempurna.</p>

<h3>Apa Itu Pengiriman Fragil?</h3>

<p>Pengiriman fragil adalah layanan pengiriman khusus untuk barang-barang yang mudah rusak, pecah, atau mengalami kerusakan akibat benturan. Layanan ini mencakup packaging khusus, penanganan ekstra hati-hati, dan tracking yang lebih detail.</p>

<div style="background: linear-gradient(135deg, #ef4444 0%, #f87171 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">⚠️ Peringatan Penting:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Kerusakan akibat pengiriman fragil tertinggi mencapai 15% jika tidak dikemas dengan benar. Packaging yang tepat adalah kunci!</p>
</div>

<h3>Jenis Barang yang Membutuhkan Handling Fragil</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏺</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Kaca & Keramik</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Piring, gelas, vas, guci</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📺</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Elektronik</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">TV, monitor, speaker</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🎨</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Seni & Koleksi</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Lukisan, patung, kerajinan</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🔧</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Peralatan Sensitif</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Kamera, laboratorium, medis</p>
  </div>
</div>

<h3>Panduan Packaging untuk Barang Fragil</h3>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">📦 Langkah demi Langkah Packing Fragil</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <ol style="margin-top: 8px; padding-left: 20px;">
      <li><strong>Pilih Kotak yang Tepat</strong> - Gunakan kardus ganda dengan ukuran sedikit lebih besar dari barang</li>
      <li><strong>Lapisi Dasar Kotak</strong> - Gunakan bubble wrap atau styrofoam setebal 5-10cm</li>
      <li><strong>Bungkus Setiap Item</strong> - Bubble wrap setiap barang secara individual</li>
      <li><strong>Tambahkan Padding</strong> - Isi semua ruang kosong dengan packing peanuts atau kertas</li>
      <li><strong>Pisahkan dengan Partisi</strong> - Untuk beberapa item, gunakan cardboard partitions</li>
      <li><strong>Tutup dengan Aman</strong> - Gunakan pita packing anti-buka (tape security)</li>
      <li><strong>Berikan Label</strong> - Tempel stiker "FRAGILE" dan "HALUS" di semua sisi</li>
    </ol>
  </div>
</details>

<h3>Material Packing yang Direkomendasikan</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Bubble Wrap</strong> - Perlindungan utama untuk benturan
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Styrofoam</strong> - Rigid protection untuk bentuk tetap
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Packing Peanuts</strong> - Mengisi ruang kosong
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Kertas Korrugat</strong> - Alternatif ramah lingkungan
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Kayu (Crate)</strong> - Untuk barang sangat berharga/berat
  </li>
</ul>

<h3>Layanan Pengiriman Fragil Kirim Cepat</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Layanan</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Fitur</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Asuransi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Fragil Basic</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Label fragil + handling khusus</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Opsional</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Fragil Plus</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Packing assistance + asuransi</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Included</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Fragil Premium</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Full packing + white glove service</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Full Coverage</td>
    </tr>
  </tbody>
</table>

<div style="background: #1e293b; border-left: 4px solid #f87171; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #f87171;">🚫 Jangan Lakukan Ini:</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Masukkan barang langsung ke kotak tanpa padding</li>
    <li>Gunakan newspaper sebagai satu-satunya pengisi</li>
    <li>Stack kotak fragil di atas barang berat</li>
    <li>Lepaskan label fragil</li>
  </ul>
</div>

<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Tips Pro:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Ambil foto paket sebelum dikirim sebagai dokumentasi. Jika terjadi kerusakan, ini akan membantu klaim asuransi.</p>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🏺 Punya Barang Rapuh?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim Cepat siap menangani barang fragil Anda dengan extra care. Packaging assistance juga tersedia!</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Kirim Barang Fragil</a>
</div>`,
  seoTitle: 'Pengiriman Fragil: Handling Khusus Barang Rapuh | Kirim Cepat',
  seoDescription: 'Nikmati layanan pengiriman fragil untuk barang rapuh. Packaging khusus, handling ekstra hati-hati, dan asuransi tersedia.',
  seoKeywords: 'kirim barang fragil, packing kaca, pengiriman elektronik, barang rapuh, handling khusus'
}

// Article 19: Ekspedisi vs Kurir
const article19 = {
  content: `<h2>Ekspedisi vs Kurir: Mana yang Lebih Cocok untuk Anda?</h2>

<p>Ketika akan mengirim paket, banyak orang bingung memilih antara ekspedisi atau kurir. Keduanya memang sama-sama menawarkan layanan pengiriman, tetapi ada perbedaan fundamental yang perlu Anda pahami untuk membuat keputusan yang tepat.</p>

<h3>Memahami Perbedaan Dasar</h3>

<p>Ekspedisi dan kurir sebenarnya saling terkait, tetapi memiliki karakteristik yang berbeda. Memahami perbedaan ini akan membantu Anda memilih layanan yang paling sesuai dengan kebutuhan.</p>

<div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💡 Fakta:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Di Indonesia, istilah "ekspedisi" dan "kurir" sering digunakan secara bergantian. Namun secara teknis, ekspedisi fokus pada pengiriman dalam jumlah besar, sementara kurir lebih ke pengiriman perorangan.</p>
</div>

<h3>Karakteristik Ekspedisi</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📦</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Volume Besar</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Minimum pengiriman puluhan kg</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏭</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">B2B Focus</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Untuk bisnis/permintaan korporat</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">💰</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Harga Satuan Rendah</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Semakin banyak, semakin murah</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">⏱️</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Waktu Fleksibel</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Jadwal tidak harus setiap hari</p>
  </div>
</div>

<h3>Karakteristik Kurir</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏃</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Cepat & Instan</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Pick-up dan delivery cepat</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">👤</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">B2C Focus</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Untuk perorangan dan retail</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🚪</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Door-to-Door</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Jemput dan antar ke rumah</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">📱</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Tracking Canggih</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Real-time GPS tracking</p>
  </div>
</div>

<h3>Kapan Memilih Ekspedisi?</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Mengirim barang dalam jumlah besar (100+ kg)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Untuk kebutuhan bisnis (distribusi toko, supplier)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Budget terbatas untuk pengiriman besar
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Waktu tidak terlalu mendesak
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Rutin mengirim barang setiap minggu/bulan
  </li>
</ul>

<h3>Kapan Memilih Kurir?</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Pengiriman personal atau retail
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Butuh pickup dan delivery cepat
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Ingin lacak paket secara real-time
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Volume kecil tapi sering (e-commerce)
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #4ade80;">✓</span> Butuh layanan tambahan (COD, asuransi)
  </li>
</ul>

<h3>Perbandingan Lengkap</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Aspek</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Ekspedisi</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Kurir</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Min. Volume</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Tinggi (10-100 kg)</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Rendah (1 kg)</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Kecepatan</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Bervariasi</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Cepat (same-day avail)</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Tracking</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Dasar</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Real-time GPS</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Layanan Tambahan</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terbatas</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Lengkap (COD, dll)</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Harga per Kg</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Lebih murah</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Lebih tinggi</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Target Pasar</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Bisnis (B2B)</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Retail (B2C)</td>
    </tr>
  </tbody>
</table>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #22d3ee; font-weight: 600;">💡 Rekomendasi Kirim Cepat</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Tidak perlu bingung! Kirim Cepat menawarkan keduanya:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li><strong>Pengiriman kecil</strong> - Gunakan layanan kurir reguler</li>
      <li><strong>Pengiriman besar</strong> - Gunak an layanan kargo/ekspedisi</li>
      <li><strong>Campuran</strong> - Kombinasi tergantung kebutuhan</li>
    </ul>
  </div>
</details>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🤔 Masih Bingung?</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Tim Kirim Cepat siap membantu Anda memilih layanan yang paling sesuai dengan kebutuhan.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Konsultasi Gratis</a>
</div>`,
  seoTitle: 'Ekspedisi vs Kurir: Mana yang Lebih Cocok? | Kirim Cepat',
  seoDescription: 'Pelajari perbedaan ekspedisi dan kurir. Temukan panduan memilih layanan pengiriman yang tepat sesuai kebutuhan Anda.',
  seoKeywords: 'ekspedisi vs kurir, pilih ekspedisi, pilih kurir, layanan pengiriman, kirim barang'
}

// Article 20: Pengiriman Berjenjang
const article20 = {
  content: `<h2>Layanan Pengiriman Berjenjang: Pilih Sesuai Kebutuhan dan Budget</h2>

<p>Kirim Cepat menawarkan berbagai tingkatan layanan pengiriman yang bisa Anda pilih sesuai kebutuhan - dari yang ekonomis hingga premium. Dengan memahami setiap jenjang, Anda bisa mengoptimalkan biaya pengiriman tanpa mengorbankan kualitas layanan.</p>

<h3>Apa Itu Pengiriman Berjenjang?</h3>

<p>Sistem pengiriman berjenjang adalah struktur layanan dengan berbagai tingkat kecepatan, harga, dan fasilitas. Ini memungkinkan pelanggan memilih layanan yang paling sesuai dengan kebutuhan spesifik mereka - apakah itu soal budget, kecepatan, atau tingkat keamanan.</p>

<div style="background: linear-gradient(135deg, #10b981 0%, #34d399 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
  <strong style="color: white;">💰 Hemat Lebih Banyak:</strong>
  <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Dengan memilih jenjang yang tepat, Anda bisa hemat hingga 50% biaya pengiriman tanpa mengorbankan kualitas!</p>
</div>

<h3>Jenjang Layanan Kirim Cepat</h3>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0;">
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🐢</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Ekonomi</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">5-7 hari kerja</p>
    <p style="color: #4ade80; font-size: 14px; font-weight: bold; margin: 8px 0 0 0;">Termurah</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🚶</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Reguler</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">3-5 hari kerja</p>
    <p style="color: #22d3ee; font-size: 14px; font-weight: bold; margin: 8px 0 0 0;">Terpopuler</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">🏃</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Express</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">1-2 hari kerja</p>
    <p style="color: #fbbf24; font-size: 14px; font-weight: bold; margin: 8px 0 0 0;">Cepat</p>
  </div>
  <div style="background: #1e293b; padding: 16px; border-radius: 12px; border: 1px solid #334155;">
    <div style="font-size: 24px; margin-bottom: 8px;">⚡</div>
    <h4 style="color: #f1f5f9; margin: 0 0 8px 0;">Same Day</h4>
    <p style="color: #94a3b8; font-size: 14px; margin: 0;">Hari yang sama</p>
    <p style="color: #f87171; font-size: 14px; font-weight: bold; margin: 8px 0 0 0;">Instant</p>
  </div>
</div>

<h3>Perbandingan Fitur per Jenjang</h3>

<table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
  <thead>
    <tr style="background: #1e293b;">
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Fitur</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Ekonomi</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Reguler</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Express</th>
      <th style="padding: 12px; text-align: left; color: white; border-bottom: 1px solid #334155;">Same Day</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Waktu</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">5-7 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">3-5 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">1-2 hari</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Same day</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Tracking</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Dasar</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Standar</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Lengkap</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Real-time</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Pick-Up</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Terjadwal</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Fleksibel</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Prioritas</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Instant</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Asuransi</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Opsional</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Opsional</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Included</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">Full Coverage</td>
    </tr>
    <tr>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">COD</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">❌</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">✓</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">✓</td>
      <td style="padding: 12px; color: #cbd5e1; border-bottom: 1px solid #334155;">✓</td>
    </tr>
  </tbody>
</table>

<h3>Tips Memilih Jenjang yang Tepat</h3>

<ul style="list-style: none; padding: 0; margin: 16px 0;">
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Ekonomi</strong> - Untuk barang non-urgent, budget terbatas
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Reguler</strong> - Kebutuhan sehari-hari, keseimbangan harga-kualitas
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Express</strong> - Untuk pelanggan yang tunggu pengiriman
  </li>
  <li style="padding: 8px 0; color: #cbd5e1; display: flex; align-items: center; gap: 12px;">
    <span style="color: #22d3ee;">✓</span> <strong>Same Day</strong> - Sangat urgent, dokumen, atau hadiah
  </li>
</ul>

<details style="background: #1e293b; border-radius: 8px; padding: 12px; margin: 16px 0; border: 1px solid #334155;">
  <summary style="cursor: pointer; color: #fbbf24; font-weight: 600;">💡 Cara Mengoptimalkan Biaya</summary>
  <div style="padding: 12px 0; color: #cbd5e1;">
    <p>Berikut strategi hemat biaya pengiriman:</p>
    <ul style="margin-top: 8px; padding-left: 20px;">
      <li>Kirim dalam jumlah banyak dengan ekonomi (lebih murah per kg)</li>
      <li>Rencanakan jauh hari agar bisa gunakan reguler/ekonomi</li>
      <li>Gabungkan beberapa paket menjadi satu pengiriman</li>
      <li>Manfaatkan promo atau membership</li>
      <li>Gunakan packing yang efisien agar biaya volumetric lebih rendah</li>
    </ul>
  </div>
</details>

<h3>Contoh Penggunaan per Jenjang</h3>

<div style="background: #1e293b; border-left: 4px solid #22d3ee; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #22d3ee;">📦 Ekonomi Cocok Untuk:</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Stock opname antar gudang</li>
    <li>Barang bulk untuk ritel</li>
    <li>Produk dengan margin tipis</li>
    <li>Pengiriman tidak mendesak</li>
  </ul>
</div>

<div style="background: #1e293b; border-left: 4px solid #22d3ee; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #22d3ee;">📦 Reguler Cocok Untuk:</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Penjualan e-commerce standar</li>
    <li>Pengiriman ke pelanggan retail</li>
    <li>Dokumen bisnis biasa</li>
    <li>Kebutuhan harian bisnis</li>
  </ul>
</div>

<div style="background: #1e293b; border-left: 4px solid #fbbf24; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #fbbf24;">📦 Express Cocok Untuk:</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Pelanggan priority</li>
    <li>Produk handmade/terlimit</li>
    <li>Business urgent</li>
    <li>Restock cepat</li>
  </ul>
</div>

<div style="background: #1e293b; border-left: 4px solid #f87171; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #f87171;">📦 Same Day Cocok Untuk:</strong>
  <ul style="color: #cbd5e1; margin-top: 8px; margin-bottom: 0; padding-left: 20px;">
    <li>Dokumen kontrak urgent</li>
    <li>Hadiah anniversary/ulang tahun</li>
    <li>Medical supplies</li>
    <li>Sample untuk meeting</li>
  </ul>
</div>

<hr style="border-color: #334155; margin: 32px 0;">

<div style="background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
  <h3 style="color: white; margin: 0 0 12px 0;">🎯 Pilih Jenjang yang Tepat!</h3>
  <p style="color: rgba(255,255,255,0.9); margin: 0 0 16px 0;">Kirim Cepat menyediakan semua jenjang layanan. Pilih sesuai kebutuhan dan budget Anda.</p>
  <a href="/deliveries/create" style="display: inline-block; background: white; color: #8b5cf6; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Mulai Pengiriman</a>
</div>`,
  seoTitle: 'Layanan Pengiriman Berjenjang: Pilih Sesuai Kebutuhan | Kirim Cepat',
  seoDescription: 'Nikmati layanan pengiriman berjenjang dari Kirim Cepat. Ekonomi, Reguler, Express, dan Same Day - pilih sesuai kebutuhan dan budget.',
  seoKeywords: 'pengiriman berjenjang, layanan reguler, express shipping, same day delivery, pilih kurir'
}

const articles = [
  { id: 11, ...article11 },
  { id: 12, ...article12 },
  { id: 13, ...article13 },
  { id: 14, ...article14 },
  { id: 15, ...article15 },
  { id: 16, ...article16 },
  { id: 17, ...article17 },
  { id: 18, ...article18 },
  { id: 19, ...article19 },
  { id: 20, ...article20 },
]

async function main() {
  console.log('🚀 Starting bulk blog content update for IDs 11-20...')
  
  for (const article of articles) {
    const { id, content, seoTitle, seoDescription, seoKeywords } = article
    
    try {
      const updatedPost = await prisma.blogPost.update({
        where: { id },
        data: { 
          content,
          seoTitle,
          seoDescription,
          seoKeywords
        }
      })
      console.log(`✅ Updated article ID ${id}: ${updatedPost.title}`)
    } catch (error) {
      console.error(`❌ Failed to update article ID ${id}:`, error)
    }
  }
  
  console.log('✅ All articles updated successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during update:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
