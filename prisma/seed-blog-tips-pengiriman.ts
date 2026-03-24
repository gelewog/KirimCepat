/**
 * Seed Script untuk Blog Kirim Cepat
 * Kategori: Tips Pengiriman (10 Artikel)
 * 
 * Cara menjalankan:
 * npx ts-node prisma/seed-blog-tips-pengiriman.ts
 * atau
 * npx tsx prisma/seed-blog-tips-pengiriman.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Helper function untuk membuat slug
function createSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// Data artikel dari blueprint-artikel.md - Kategori: Tips Pengiriman
const articles = [
  {
    title: "10 Tips Agar Paket Anda Tiba dengan Aman dan Cepat",
    slug: "10-tips-agar-paket-anda-tiba-dengan-aman-dan-cepat",
    excerpt: "Temukan rahasia pengiriman paket yang aman dan cepat dengan 10 tips jitu dari Kirim Cepat. Panduan lengkap untuk menghindari kerusakan dan keterlambatan.",
    content: `<h2>10 Tips Agar Paket Anda Tiba dengan Aman dan Cepat</h2>
<p>Mengirim paket memang terlihat mudah, tapi ada banyak hal yang perlu diperhatikan agar paket tiba di tujuan dalam kondisi prima. Berikut adalah 10 tips lengkap dari Kirim Cepat:</p>

<h3>1. Gunakan Kemasan yang Tepat</h3>
<p>Pilih kotak yang sesuai ukuran dengan barang Anda. Hindari kotak yang terlalu besar karena barang akan bergeser saat pengiriman.</p>

<h3>2. Lapisi dengan Material Pelindung</h3>
<p>Gunakan bubble wrap, styrofoam, atau newspaper untuk melindungi barang fragile.</p>

<h3>3. Rekem Semua Bagian Kotak</h3>
<p>Pastikan semua sisi kotak direkem dengan kuat menggunakan pita packing yang berkualitas.</p>

<h3>4. Label yang Jelas dan Lengkap</h3>
Tuliskan nama penerima, alamat lengkap, dan nomor telepon dengan jelas.</p>

<h3>5. Asuransi Pengiriman</h3>
<p>Untuk barang berharga, selalu gunakan layanan asuransi untuk melindungi nilai paket Anda.</p>

<h3>6. Pilih Layanan yang Tepat</h3>
<p>Pilih layanan pengiriman sesuai kebutuhan: reguler untuk hemat, ekspress untuk mendesak.</p>

<h3>7. Lacak Paket Secara Berkala</h3>
<p>Gunakan nomor resi untuk melacak status paket Anda secara real-time.</p>

<h3>8. Hindari Mengirim Barang Terlarang</h3>
<p>Pastikan barang Anda tidak termasuk dalam kategori barang yang dilarang kirim.</p>

<h3>9. Verifikasi Alamat Penerima</h3>
<p>Konfirmasikan alamat lengkap kepada penerima sebelum mengirim.</p>

<h3>10. Simpan Bukti Pengiriman</h3>
<p>Simpan struk atau resi sebagai bukti jika terjadi masalah.</p>

<p>Dengan mengikuti tips di atas, paket Anda akan tiba dengan aman dan cepat! Hubungi Kirim Cepat untuk pengalaman pengiriman terbaik.</p>`,
    coverImage: "/images/blog/tips-pengemasan-paket.jpg",
    coverImageAlt: "Ilustrasi tips mengemas paket dengan aman",
    status: "PUBLISHED",
    isFeatured: true,
    isTrending: false,
    isPopular: true,
    readTime: 5,
    wordCount: 850,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "10 Tips Agar Paket Tiba Aman dan Cepat | Kirim Cepat",
    seoDescription: "Pelajari 10 tips jitu agar paket Anda tiba dengan aman dan cepat. Panduan lengkap packaging, pemilihan layanan, dan tracking dari Kirim Cepat.",
    seoKeywords: "tips kirim paket, paket aman, pengiriman cepat, cara kemas paket, layanan kurir"
  },
  {
    title: "Cara Mengemas Paket Agar Tidak Rusak Saat Pengiriman",
    slug: "cara-mengemas-paket-agar-tidak-rusak-saat-pengiriman",
    excerpt: "Panduan lengkap teknik mengemas paket dengan benar agar barang Anda terlindungi sempurna selama proses pengiriman.",
    content: `<h2>Cara Mengemas Paket Agar Tidak Rusak Saat Pengiriman</h2>
<p>Kerusakan paket saat pengiriman adalah masalah yang sering dihadapi. Dengan teknik mengemas yang tepat, Anda dapat mencegah hal ini terjadi.</p>

<h3>Pilih Kemasan yang Sesuai</h3>
<p>Kotak harus cukup kuat untuk menahan berat isinya. Gunakan kardus bergelombang untuk perlindungan ekstra.</p>

<h3>Teknik Lapisan Berlapis</h3>
<ul>
  <li>Lapisan pertama: Bubble wrap pada setiap barang</li>
  <li>Lapisan kedua: Paper padding di sekeliling</li>
  <li>Lapisan ketiga: Kotak dalam kotak untuk barang sangat rapuh</li>
</ul>

<h3>Pengisian Rongga</h3>
<p>Isi semua ruang kosong dalam kotak dengan material peredam seperti:</p>
<ul>
  <li>Koran bekas</li>
  <li>Bubble wrap</li>
  <li>Styrofoam peanuts</li>
  <li>Kertas kraft</li>
</ul>

<h3>Perekatan yang Kuat</h3>
<p>Gunakan pita packing bening atau cokelat yang lebar. Rekem dengan pola H untuk kekuatan maksimal.</p>

<h3>Label yang Tepat</h3>
<p>Tambahkan label "FRAGILE" atau "HANDLE WITH CARE" untuk barang rapuh.</p>

<p>Kirim dengan tenang bersama Kirim Cepat - kami akan menangani paket Anda dengan penuh kehati-hatian.</p>`,
    coverImage: "/images/blog/cara-mengemas-paket.jpg",
    coverImageAlt: "Panduan mengemas paket dengan benar",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: true,
    isPopular: false,
    readTime: 4,
    wordCount: 680,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "Cara Mengemas Paket Agar Tidak Rusak | Kirim Cepat",
    seoDescription: "Pelajari teknik mengemas paket yang benar agar barang tidak rusak saat pengiriman. Tips lengkap dari packing hingga pelabelan.",
    seoKeywords: "cara kemas paket, packaging pengiriman, mencegah kerusakan paket, tips packing"
  },
  {
    title: "Panduan Lengkap: Cara Melacak Paket Kirim Cepat",
    slug: "panduan-lengkap-cara-melacak-paket-kirim-cepat",
    excerpt: "Tidak perlu bingung melacak paket Anda. Berikut panduan lengkap cara melacak pengiriman melalui Kirim Cepat.",
    content: `<h2>Panduan Lengkap: Cara Melacak Paket Kirim Cepat</h2>
<p>Melacak paket kini semakin mudah dengan Kirim Cepat. Berikut panduan lengkapnya:</p>

<h3>Melacak via Website</h3>
<ol>
  <li>Kunjungi website Kirim Cepat</li>
  <li>Cari kolom "Lacak Paket"</li>
  <li>Masukkan nomor resi</li>
  <li>Klik tombol "Lacak"</li>
</ol>

<h3>Melacak via Aplikasi Mobile</h3>
<ol>
  <li>Buka aplikasi Kirim Cepat</li>
  <li>Pilih menu "Lacak"</li>
  <li>Scan barcode atau masukkan nomor resi</li>
  <li>Lihat status pengiriman real-time</li>
</ol>

<h3>Melacak via WhatsApp</h3>
<p>Kirim pesan dengan format: LACAK [nomor resi] ke nomor WhatsApp resmi Kirim Cepat.</p>

<h3>Apa Saja Informasi yang Didapat?</h3>
<ul>
  <li>Status paket saat ini</li>
  <li>Lokasi terakhir paket</li>
  <li>Riwayat pengiriman</li>
  <li>Perkiraan waktu tiba</li>
</ul>

<h3>Tips Melacak Paket</h3>
<ul>
  <li>Simpan nomor resi dengan baik</li>
  <li>Lacak secara berkala untuk update terkini</li>
  <li>Hubungi customer service jika ada kendala</li>
</ul>

<p>Nikmati ketenangan dengan melacak paket Anda kapan saja bersama Kirim Cepat!</p>`,
    coverImage: "/images/blog/melacak-paket.jpg",
    coverImageAlt: "Cara melacak paket Kirim Cepat",
    status: "PUBLISHED",
    isFeatured: true,
    isTrending: false,
    isPopular: true,
    readTime: 3,
    wordCount: 520,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "Cara Melacak Paket Kirim Cepat | Panduan Lengkap",
    seoDescription: "Pelajari cara melacak paket Kirim Cepat via website, aplikasi, dan WhatsApp. Panduan lengkap dengan screenshot.",
    seoKeywords: "lacak paket, tracking kirim cepat, cara cek resi, lacak pengiriman"
  },
  {
    title: "Apa Saja yang Tidak Boleh Dikirim Menggunakan Kurir?",
    slug: "apa-saja-yang-tidak-boleh-dikirim-menggunakan-kurir",
    excerpt: "Ketahui daftar barang dilarang kirim untuk menghindari masalah hukum dan keuangan. Panduan lengkap dari Kirim Cepat.",
    content: `<h2>Apa Saja yang Tidak Boleh Dikirim Menggunakan Kurir?</h2>
<p>Sebelum mengirim paket, penting untuk mengetahui barang apa saja yang dilarang. Berikut panduan lengkapnya:</p>

<h3>Barang Berbahaya (Dangerous Goods)</h3>
<ul>
  <li>Bahan peledak (bom, kembang api)</li>
  <li>Bahan mudah terbakar (bensin, spiritus)</li>
  <li>Gas bertekanan (aerosol, tabung gas)</li>
  <li>Zat kimia korosif</li>
  <li>Radioaktif</li>
</ul>

<h3>Barang Ilegal</h3>
<ul>
  <li>Senjata dan amunisi</li>
  <li>Narkoba dan zat psikotropika</li>
  <li>Barang curian</li>
  <li>Barang bajakan</li>
  <li>Flora dan fauna dilindungi</li>
</ul>

<h3>Barang Sensitif</h3>
<ul>
  <li>Uang tunai dan surat berharga</li>
  <li>Dokumen identitas penting</li>
  <li>Logam mulia tanpa asuransi</li>
  <li>Makanan mudah busuk</li>
  <li>Tanaman hidup</li>
</ul>

<h3>Barang dengan Pembatasan</h3>
<ul>
  <li>Obat-obatan (perlu izin khusus)</li>
  <li>Alkohol (membutuhkan lisensi)</li>
  <li>Produk tembakau</li>
  <li>Barang antik dan koleksi</li>
</ul>

<h3>Konsekuensi Melanggar Aturan</h3>
<p>Mengirim barang terlarang dapat mengakibatkan:</p>
<ul>
  <li>Penundaan pengiriman</li>
  <li>Pemusnahan barang</li>
  <li>Denda hukum</li>
  <li>Tuntutan pidan</li>
</ul>

<p>Kirim dengan bertanggung jawab bersama Kirim Cepat. Hubungi kami jika ada pertanyaan tentang kelayakan barang.</p>`,
    coverImage: "/images/blog/barang-larang-kurir.jpg",
    coverImageAlt: "Ilustrasi barang dilarang kirim",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: false,
    isPopular: true,
    readTime: 4,
    wordCount: 720,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "Barang Tidak Boleh Dikirim Kurir | Daftar Lengkap",
    seoDescription: "Ketahui barang-barang yang dilarang dikirim melalui kurir. Panduan lengkap untuk menghindari masalah hukum.",
    seoKeywords: "barang dilarang kirim, barang terlarang kurir, prohibitions shipping, dangerous goods"
  },
  {
    title: "Cara Menghitung Ongkos Kirim yang Tepat dan Hemat",
    slug: "cara-menghitung-ongkos-kirim-yang-tepat-dan-hemat",
    excerpt: "Pelajari faktor-faktor yang mempengaruhi ongkos kirim dan tips hemat pengiriman paket Anda.",
    content: `<h2>Cara Menghitung Ongkos Kirim yang Tepat dan Hemat</h2>
<p>Memahami cara menghitung ongkos kirim membantu Anda menghemat biaya pengiriman. Berikut panduan lengkapnya:</p>

<h3>Faktor yang Mempengaruhi Ongkos Kirim</h3>

<h4>1. Berat Paket</h4>
<p>Berat actual vs berat volumetrik - kurir akan menggunakan yang lebih besar.</p>

<h4>2. Dimensi Paket</h4>
<p>Kotak besar dengan isi ringan akan dikenakan biaya berdasarkan volume.</p>

<h4>3. Jarak Pengiriman</h4>
<p>Semakin jauh tujuan, semakin tinggi biaya pengiriman.</p>

<h4>4. Jenis Layanan</h4>
<ul>
  <li>Reguler: Harga terjangkau, waktu lebih lama</li>
  <li>Express: Lebih mahal, tiba lebih cepat</li>
  <li>Same-day: Paling mahal, tiba hari yang sama</li>
</ul>

<h4>5. Asuransi</h4>
<p>Barang berharga tambahan biaya asuransi 0.5-1% dari nilai barang.</p>

<h3>Rumus Perhitungan</h3>
<pre>
Biaya = (Berat × Tarif/kg) + Biayaadmin + Asuransi (jika ada)
</pre>

<h3>Tips Menghemat Ongkos Kirim</h3>
<ol>
  <li>Kecilkan ukuran kemasan semaksimal mungkin</li>
  <li>Gabungkan beberapa barang dalam satu paket</li>
  <li>Pilih layanan reguler jika tidak mendesak</li>
  <li>Manfaatkan promo dan diskon Kirim Cepat</li>
  <li>Jadilah member untuk mendapat harga khusus</li>
</ol>

<h3>Kalkulator Ongkos Kirim</h3>
<p>Gunakan kalkulator online Kirim Cepat untuk estimasi biaya akurat sebelum mengirim.</p>

<p>Hemat lebih banyak dengan Kirim Cepat - terpercaya dan terjangkau!</p>`,
    coverImage: "/images/blog/ongkos-kirim.jpg",
    coverImageAlt: "Cara menghitung ongkos kirim",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: true,
    isPopular: false,
    readTime: 4,
    wordCount: 680,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "Cara Menghitung Ongkos Kirim yang Tepat dan Hemat",
    seoDescription: "Pelajari faktor-faktor ongkos kirim dan tips hemat. Panduan lengkap menggunakan kalkulator pengiriman.",
    seoKeywords: "ongkos kirim, cara hitung ongkir, tarif kurir, hemat pengiriman"
  },
  {
    title: "Perbedaan Pengiriman Reguler vs Ekspress: Mana yang Lebih Baik?",
    slug: "perbedaan-pengiriman-reguler-vs-ekspress-mana-yang-lebih-baik",
    excerpt: "Pilih pengiriman yang tepat antara reguler dan ekspress. Simak perbedaan lengkapnya di sini.",
    content: `<h2>Perbedaan Pengiriman Reguler vs Ekspress: Mana yang Lebih Baik?</h2>
<p>Memilih jenis pengiriman yang tepat sangat penting. Berikut perbandingan lengkap:</p>

<h3>Pengiriman Reguler</h3>
<ul>
  <li><strong>Waktu pengiriman:</strong> 2-5 hari kerja</li>
  <li><strong>Harga:</strong> Lebih terjangkau</li>
  <li><strong>Cocok untuk:</strong> Paket tidak mendesak, bisnis dengan margin tipis</li>
  <li><strong>Tracking:</strong> Tersedia dengan update berkala</li>
</ul>

<h3>Pengiriman Ekspress</h3>
<ul>
  <li><strong>Waktu pengiriman:</strong> 1-2 hari kerja</li>
  <li><strong>Harga:</strong> Lebih mahal 30-50%</li>
  <li><strong>Cocok untuk:</strong> Paket mendesak, dokumen penting</li>
  <li><strong>Tracking:</strong> Real-time tracking</li>
</ul>

<h3>Perbandingan Tabel</h3>
<table>
  <tr><th>Aspek</th><th>Reguler</th><th>Ekspress</th></tr>
  <tr><td>Waktu</td><td>2-5 hari</td><td>1-2 hari</td></tr>
  <tr><td>Harga</td><td>Terjangkau</td><td>Lebih mahal</td></tr>
  <tr><td>Prioritas</td><td>Rendah</td><td>Tinggi</td></tr>
  <tr><td>Tracking</td><td>Berkala</td><td>Real-time</td></tr>
</table>

<h3>Kapan Memilih Yang Mana?</h3>

<h4>Pilih Reguler Jika:</h4>
<ul>
  <li>Budget terbatas</li>
  <li>Paket tidak mendesak</li>
  <li>Mengirim dalam jumlah banyak</li>
  <li>Bisnis offline/online shop</li>
</ul>

<h4>Pilih Ekspress Jika:</h4>
<ul>
  <li>Ada deadline ketat</li>
  <li>Mengirim dokumen penting</li>
  <li>Pelanggan meminta mendesak</li>
  <li>Emergency delivery</li>
</ul>

<h3>Tips Pilihan Cerdas</h3>
<p>Gunakan layanan campuran - reguler untuk stok, ekspress untuk pesanan mendesak.</p>

<p>Kirim pintar dengan Kirim Cepat - pilihan layanan ada di tangan Anda!</p>`,
    coverImage: "/images/blog/reguler-vs-ekspress.jpg",
    coverImageAlt: "Perbandingan pengiriman reguler dan ekspress",
    status: "PUBLISHED",
    isFeatured: true,
    isTrending: false,
    isPopular: true,
    readTime: 4,
    wordCount: 750,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "Perbedaan Pengiriman Reguler vs Ekspress | Kirim Cepat",
    seoDescription: "Bandyingkan pengiriman reguler dan ekspress. Kapan harus memilih哪个? Panduan lengkap di sini.",
    seoKeywords: "reguler vs ekspress, jenis pengiriman, layanan kurir, pengiriman cepat"
  },
  {
    title: "Tips Memilih Layanan Kurir yang Terpercaya untuk Bisnis Anda",
    slug: "tips-memilih-layanan-kurir-yang-terpercaya-untuk-bisnis-anda",
    excerpt: "Panduan lengkap memilih layanan kurir terbaik untuk bisnis. Perhatikan faktor-faktor penting ini.",
    content: `<h2>Tips Memilih Layanan Kurir yang Terpercaya untuk Bisnis Anda</h2>
<p>Memilih kurir yang tepat adalah kunci keberhasilan bisnis online. Berikut panduan lengkapnya:</p>

<h3>Kriteria Pemilihan Kurir</h3>

<h4>1. Keandalan (Reliability)</h4>
<ul>
  <li>Track record pengiriman tepat waktu</li>
  <li>Persentase kerusakan rendah</li>
  <li>Reputasi di industri</li>
</ul>

<h4>2. Jangkauan Layanan</h4>
<ul>
  <li>Cakupan area pengiriman</li>
  <li>Layanan internasional (jika perlu)</li>
  <li>Options delivery (door-to-door, drop-off)</li>
</ul>

<h4>3. Harga Kompetitif</h4>
<ul>
  <li>Struktur harga transparan</li>
  <li>Potongan volume untuk bisnis</li>
  <li>Promo dan diskon tersedia</li>
</ul>

<h4>4. Layanan Pelanggan</h4>
<ul>
  <li>Responsif dan profesional</li>
  <li>Multiple channel (telp, WA, email)</li>
  <li>Jam operasional luas</li>
</ul>

<h4>5. Teknologi</h4>
<ul>
  <li>Tracking real-time</li>
  <li>API integration</li>
  <li>Sistem otomatisasi</li>
</ul>

<h3>Tips Praktis</h3>
<ol>
  <li>Coba beberapa kurir untuk comparison</li>
  <li>Minta sample agreement</li>
  <li>Baca review dari seller lain</li>
  <li>Negosiasi harga untuk volume besar</li>
  <li>Pilih yang punya CS berbahasa Indonesia</li>
</ol>

<h3>Red Flags yang Harus Dihindari</h3>
<ul>
  <li>Harga terlalu murah dari market</li>
  <li>Tidak ada kontak jelas</li>
  <li>Review buruk di media sosial</li>
  <li>Tidak menyediakan tracking</li>
</ul>

<p>Kirim Cepat hadir sebagai solusi kurir terpercaya untuk bisnis Anda. Hubungi kami sekarang!</p>`,
    coverImage: "/images/blog/pilih-kurir-terpercaya.jpg",
    coverImageAlt: "Tips memilih kurir untuk bisnis",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: true,
    isPopular: false,
    readTime: 5,
    wordCount: 820,
    difficulty: "Menengah",
    estimatedValue: "Gratis",
    seoTitle: "Tips Memilih Kurir Terpercaya untuk Bisnis | Kirim Cepat",
    seoDescription: "Panduan lengkap memilih layanan kurir yang dapat diandalkan untuk bisnis Anda. Kriteria dan tips praktis.",
    seoKeywords: "pilih kurir bisnis, layanan kurir terpercaya, kurir untuk online shop, partnership kurir"
  },
  {
    title: "Cara Melindungi Paket Bernilai Tinggi Saat Pengiriman",
    slug: "cara-melindungi-paket-bernilai-tinggi-saat-pengiriman",
    excerpt: "Lindugi paket berharga Anda dengan benar. Panduan lengkap asuransi dan teknik packing untuk barang mewah.",
    content: `<h2>Cara Melindungi Paket Bernilai Tinggi Saat Pengiriman</h2>
<p>Mengirim barang bernilai tinggi membutuhkan perlindungan ekstra. Berikut panduan lengkapnya:</p>

<h3>Jenis Perlindungan</h3>

<h4>1. Asuransi Pengiriman</h4>
<p>Asuransi adalah perlindungan finansial jika terjadi kerusakan atau kehilangan.</p>
<ul>
  <li>Premi: 0.5-1% dari nilai barang</li>
  <li>Klaim: Proses cepat dengan dokumen lengkap</li>
  <li>Coverage: Nilai penuh barang</li>
</ul>

<h4>2. Packaging Khusus</h4>
<ul>
  <li>Kotak double-wall untuk perlindungan ekstra</li>
  <li>Custom foam insert</li>
  <li>Shock absorbers</li>
  <li>Sealed moisture barrier</li>
</ul>

<h4>3. Layanan Premium</h4>
<ul>
  <li>White glove service</li>
  <li> Dedicated courier</li>
  <li>Temperature controlled</li>
  <li>Escort service</li>
</ul>

<h3>Langkah-Langkah Perlindungan</h3>
<ol>
  <li><strong>Dokumentasi:</strong> Foto barang sebelum dikirim</li>
  <li><strong>Valuasi:</strong> Siapkan bukti nilai (invoice, receipt)</li>
  <li><strong>Asuransi:</strong> Ambil asuransi sesuai nilai barang</li>
  <li><strong>Packaging:</strong> Gunakan packing profesional</li>
  <li><strong>Tracking:</strong> Pantau paket secara aktif</li>
</ul>

<h3>Barang yang Membutuhkan Perlindungan Extra</h3>
<ul>
  <li>Electronics (HP, laptop, kamera)</li>
  <li>Perhiasan dan jam tangan</li>
  <li>Barang seni dan koleksi</li>
  <li>Dokumen penting</li>
  <li>Alat musik</li>
</ul>

<h3>Jika Terjadi Masalah</h3>
<ul>
  <li>Foto bukti kerusakan</li>
  <li>Hubungi kurir dalam 24 jam</li>
  <li>Siapkan dokumen klaim</li>
  <li>Ikuti proses klaim hingga selesai</li>
</ul>

<p>Kirim aman paket berharga Anda bersama Kirim Cepat dengan layanan premium kami!</p>`,
    coverImage: "/images/blog/paket-bernilai-tinggi.jpg",
    coverImageAlt: "Melindungi paket berharga",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: false,
    isPopular: true,
    readTime: 5,
    wordCount: 780,
    difficulty: "Menengah",
    estimatedValue: "Gratis",
    seoTitle: "Cara Melindungi Paket Bernilai Tinggi | Kirim Cepat",
    seoDescription: "Panduan lengkap melindungi paket mewah: asuransi, packing khusus, dan layanan premium.",
    seoKeywords: "asuransi pengiriman, paket berharga, packing premium, barang mewah kirim"
  },
  {
    title: "Mengapa Tracking Number Penting dalam Pengiriman Paket?",
    slug: "mengapa-tracking-number-penting-dalam-pengiriman-paket",
    excerpt: "Pahami pentingnya tracking number dan bagaimana memanfaatkannya untuk pengalaman pengiriman terbaik.",
    content: `<h2>Mengapa Tracking Number Penting dalam Pengiriman Paket?</h2>
<p>Tracking number adalah identitas unik paket Anda. Berikut mengapa sangat penting:</p>

<h3>Apa Itu Tracking Number?</h3>
<p>Nomor unik yang diberikan untuk setiap paket, berisi informasi tentang:</p>
<ul>
  <li>Asal pengiriman</li>
  <li>Tujuan akhir</li>
  <li>Status pengiriman</li>
  <li>Riwayat lokasi</li>
</ul>

<h3>Manfaat Tracking Number</h3>

<h4>1. Transparansi</h4>
<p>Pengirim dan penerima dapat memantau status paket secara real-time.</p>

<h4>2. Akuntabilitas</h4>
<p>Setiap perpindahan tercatat, memudahkan jika terjadi masalah.</p>

<h4>3. Kepercayaan</h4>
<p>Pelanggan merasa tenang mengetahui posisi paket mereka.</p>

<h4>4. Efisiensi Bisnis</h4>
<p>Bisnis dapat memberikan informasi akurat kepada pelanggan.</p>

<h4>5. Bukti Pengiriman</h4>
<p>Dapat digunakan sebagai bukti jika terjadi sengketa.</p>

<h3>Cara Menggunakan Tracking Number</h3>
<ol>
  <li>Simpan nomor resi dengan aman</li>
  <li>Masukkan di website/aplikasi kurir</li>
  <li>Pantau status secara berkala</li>
  <li>Terima notifikasi update</li>
</ol>

<h3>Informasi dari Tracking</h3>
<ul>
  <li>Pick-up request submitted</li>
  <li>Package picked up</li>
  <li>In transit to destination</li>
  <li>Arrived at sorting facility</li>
  <li>Out for delivery</li>
  <li>Delivered</li>
</ul>

<h3>Tips Menggunakan Tracking</h3>
<ul>
  <li>Share tracking number ke penerima</li>
  <li>Cek berkala untuk update</li>
  <li>Hubungi CS jika ada kejanggalan</li>
  <li>Gunakan notifikasi otomatis</li>
</ul>

<p>Nikmati transparansi pengiriman dengan tracking lengkap dari Kirim Cepat!</p>`,
    coverImage: "/images/blog/tracking-number.jpg",
    coverImageAlt: "Pentingnya tracking number",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: false,
    isPopular: false,
    readTime: 3,
    wordCount: 580,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "Pentingnya Tracking Number dalam Pengiriman | Kirim Cepat",
    seoDescription: "Pelajari mengapa tracking number sangat penting dalam pengiriman paket. Manfaat dan cara menggunakannya.",
    seoKeywords: "tracking number, lacak paket, nomor resi, transparansi pengiriman"
  },
  {
    title: "Cara Menghindari Penundaan Pengiriman Paket Anda",
    slug: "cara-menghindari-penundaan-pengiriman-paket-anda",
    excerpt: "Pahami penyebab umum keterlambatan dan cara mencegahnya. Kirim tepat waktu dengan tips ini.",
    content: `<h2>Cara Menghindari Penundaan Pengiriman Paket Anda</h2>
<p>Keterlambatan pengiriman bisa dihindari! Berikut panduan lengkapnya:</p>

<h3>Penyebab Umum Keterlambatan</h3>

<h4>1. Alamat Tidak Lengkap</h4>
<p>Alamat yang tidak jelas atau缺少详细信息 menyebabkan paket tersesat.</p>

<h4>2. Informasi Penerima Salah</h4>
<p>Nomor telepon salah atau nama penerima tidak jelas.</p>

<h4>3. Pengemasan Tidak Tepat</h4>
<p>Kotak rusak atau label tidak terbaca.</p>

<h4>4. Cuaca Buruk</h4>
<p>Banjir, badai, atau bencana alam dapat menghambat pengiriman.</p>

<h4>5. Volume Tinggi</h4>
<p>Momen khusus (liburan, harbolnas) meningkatkan workload.</li>

<h3>Cara Mencegah Keterlambatan</h3>

<h4>Verifikasi Alamat</h4>
<ul>
  <li>Pastikan alamat lengkap dengan patokan</li>
  <li>Tambahkan kode pos dengan benar</li>
  <li>Konfirmasikan nomor telepon aktif</li>
</ul>

<h4>Kemas dengan Benar</h4>
<ul>
  <li>Gunakan kemasan yang kokoh</li>
  <li>Label tidak mudah rusak</li>
  <li>Tambahkan label cadangan</li>
</ul>

<h4>Pilih Waktu yang Tepat</h4>
<ul>
  <li>Hindari pengiriman menjelang holidays</li>
  <li>Kirim lebih awal untuk deadline</li>
  <li>Gunakan layanan ekspress jika mendesak</li>
</ul>

<h4>Siapkan Dokumen</h4>
<ul>
  <li>Invoice dan packing list</li>
  <li>Dokumen ekspor/impor jika perlu</li>
  <li>Surat izin khusus (jika diperlukan)</li>
</ul>

<h3>Jika Sudah Terlambat</h3>
<ol>
  <li>Cek status tracking online</li>
  <li>Hubungi customer service</li>
  <li>Konfirmasi dengan penerima</li>
  <li>Ajukan klaim jika diperlukan</li>
</ol>

<h3>Layanan Kirim Cepat</h3>
<p>Dengan jaringan luas dan sistem modern, Kirim Cepat minimized keterlambatan untuk pengiriman terbaik Anda.</p>

<p>Kirim tepat waktu, tanpa khawatir bersama Kirim Cepat!</p>`,
    coverImage: "/images/blog/hindari-keterlambatan.jpg",
    coverImageAlt: "Cara mencegah keterlambatan pengiriman",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: true,
    isPopular: false,
    readTime: 4,
    wordCount: 720,
    difficulty: "Pemula",
    estimatedValue: "Gratis",
    seoTitle: "Cara Menghindari Penundaan Pengiriman Paket | Kirim Cepat",
    seoDescription: "Pelajari penyebab keterlambatan pengiriman dan cara mencegahnya. Tips praktis untuk pengiriman tepat waktu.",
    seoKeywords: "keterlambatan pengiriman, avoid delays, pengiriman tepat waktu, tips kirim paket"
  }
]

async function main() {
  console.log('🚀 Starting blog seeding...')

  // 1. Create or get default author
  let author = await prisma.blogAuthor.findFirst({
    where: { name: 'Tim Kirim Cepat' }
  })

  if (!author) {
    author = await prisma.blogAuthor.create({
      data: {
        name: 'Tim Kirim Cepat',
        role: 'Content Writer',
        bio: 'Tim penulis konten Kirim Cepat yang berbagi tips dan informasi seputar pengiriman paket dan logistik.',
        avatar: '/images/authors/team-kirim-cepat.jpg',
        email: 'info@kirimcepat.com',
        expertise: JSON.stringify(['Logistik', 'Pengiriman', 'Tips Bisnis']),
        isActive: true
      }
    })
    console.log('✅ Created author:', author.name)
  } else {
    console.log('📝 Using existing author:', author.name)
  }

  // 2. Create or get category "Tips Pengiriman"
  let category = await prisma.blogCategory.findFirst({
    where: { slug: 'tips-pengiriman' }
  })

  if (!category) {
    category = await prisma.blogCategory.create({
      data: {
        name: 'Tips Pengiriman',
        slug: 'tips-pengiriman',
        description: 'Tips dan panduan lengkap seputar pengiriman paket yang aman, cepat, dan efisien.',
        color: '#10b981', // emerald-500
        icon: 'truck',
        sortOrder: 1,
        isActive: true
      }
    })
    console.log('✅ Created category:', category.name)
  } else {
    console.log('📝 Using existing category:', category.name)
  }

  // 3. Create or get some tags
  const tagData = [
    { name: 'Tips', slug: 'tips', color: '#3b82f6' },
    { name: 'Pengiriman', slug: 'pengiriman', color: '#10b981' },
    { name: 'Paket', slug: 'paket', color: '#8b5cf6' },
    { name: 'Aman', slug: 'aman', color: '#ef4444' },
    { name: 'Cepat', slug: 'cepat', color: '#f59e0b' }
  ]

  const createdTags = []
  for (const tag of tagData) {
    let existingTag = await prisma.blogTag.findFirst({
      where: { slug: tag.slug }
    })
    
    if (!existingTag) {
      existingTag = await prisma.blogTag.create({
        data: tag
      })
      console.log('✅ Created tag:', existingTag.name)
    } else {
      console.log('📝 Using existing tag:', existingTag.name)
    }
    createdTags.push(existingTag)
  }

  // 4. Create articles
  for (const article of articles) {
    const existingPost = await prisma.blogPost.findFirst({
      where: { slug: article.slug }
    })

    if (!existingPost) {
      const post = await prisma.blogPost.create({
        data: {
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          coverImage: article.coverImage,
          coverImageAlt: article.coverImageAlt,
          status: article.status,
          isFeatured: article.isFeatured,
          isTrending: article.isTrending,
          isPopular: article.isPopular,
          readTime: article.readTime,
          wordCount: article.wordCount,
          language: 'Indonesia',
          difficulty: article.difficulty,
          estimatedValue: article.estimatedValue,
          seoTitle: article.seoTitle,
          seoDescription: article.seoDescription,
          seoKeywords: article.seoKeywords,
          authorId: author.id,
          categoryId: category.id,
          publishedAt: article.status === 'PUBLISHED' ? new Date() : null,
          views: Math.floor(Math.random() * 500) + 100, // Random views between 100-600
          likes: Math.floor(Math.random() * 50) + 10,   // Random likes between 10-60
          shares: Math.floor(Math.random() * 20) + 5     // Random shares between 5-25
        }
      })

      // Add tags to the post
      const randomTags = createdTags.slice(0, Math.floor(Math.random() * 3) + 2) // 2-4 random tags
      for (const tag of randomTags) {
        await prisma.blogPostTag.create({
          data: {
            postId: post.id,
            tagId: tag.id
          }
        })
      }

      console.log('✅ Created article:', post.title)
    } else {
      console.log('📝 Article already exists:', article.title)
    }
  }

  // 5. Update category posts count
  const postsCount = await prisma.blogPost.count({
    where: { categoryId: category.id }
  })
  
  await prisma.blogCategory.update({
    where: { id: category.id },
    data: { postsCount }
  })

  // 6. Update author posts count
  const authorPostsCount = await prisma.blogPost.count({
    where: { authorId: author.id }
  })
  
  await prisma.blogAuthor.update({
    where: { id: author.id },
    data: { postsCount: authorPostsCount }
  })

  console.log('\n🎉 Blog seeding completed successfully!')
  console.log(`📊 Total articles created: ${articles.length}`)
  console.log(`📁 Category: ${category.name}`)
  console.log('\n👤 Author:', author.name)
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
