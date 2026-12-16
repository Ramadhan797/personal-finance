# Financuy R3 · Fondasi Starpay

R3 memakai checkpoint `63078f2a66795ce850ff5cc6da10f002ef77e4d5` di `feat/ui-redesign`. Kedua rute memakai data demonstrasi lokal. Rute pada ekspor showcase adalah `/showcase/r3-home` dan `/showcase/r3-statistics`. Tema mengikuti sistem dan bisa diganti melalui Profil di dock. Pilihan Dompet membuka carousel dan Statistik membuka laporan demonstrasi. Tombol tambah dan aksi cepat menunjukkan konteks tindakan tanpa menulis buku keuangan.

## Verifikasi handoff

ZIP lulus pemeriksaan CRC untuk 16 berkas dan diekstrak di luar checkout Git. SHA-256, ukuran berkas, dimensi 400 × 400 dan kanal alfa enam WebP cocok dengan manifest. Dua SVG memiliki `viewBox` 201 × 256. Path dan keenam koefisien transform masing-masing cocok dengan JSON audit. Kedua SVG memakai clipping radius 24. JSON berisi 1.176 node. SHA-256 `canvas.fig` tercatat sebagai jejak audit karena biner Figma asli tidak disertakan. Pratinjau thumbnail dan layer audit dipakai untuk perbandingan. [Lisensi dan checksum](ASSETS.md)

## Pemetaan sumber ke komponen

| Sumber Starpay | Implementasi dan adaptasi |
|---|---|
| Home `13:680–682`, 375 × 812, margin 24, sela bagian 32 | Beranda memakai margin dan sela sumber. Header memakai label Financuy, konteks data demonstrasi dan pintasan Kalender. Inset mengambil nilai runtime. |
| Carousel `13:691`; varian `2:7408`, `2:7407` | `WalletCard` dan `WalletCarousel` memakai kartu 201 × 256, radius 24 dan sela 24. Kartu kedua muncul sebagian sebagai petunjuk gulir. Tinggi dapat bertambah saat teks membesar. Nama dompet dan nominal Rupiah mengisi ruang sebelum ornamen. |
| Vektor `2:7379` dan `2:7393` | Pratinjau privat merender dua SVG sumber dengan path, transform dan clipping asli, posisi dasar 201 × 256. Tema Gelap memakai pasangan yang sama. Pratinjau publik menggunakan bidang lavender dan peach dari sumber. |
| Transfer `13:694` dan Transaksi `13:717–722` | Empat aksi keuangan memakai ikon Lucide dan alur demo yang dapat dibuka. `TransactionRow` memakai tinggi minimum 72 dan lebar isi 327 pada frame 375. Baris memakai divider tipis dan teks bisa membungkus. |
| Statistik `13:747–748`; kartu `13:801`, `13:810` | Sela bagian statistik 30. `MetricPair` memakai tinggi minimum 104, radius 16 dan sela 17. Pada frame 375, lebar kartu sekitar 155 karena total lebar isi 327. Pasangan ditumpuk pada lebar sempit atau skala teks besar. |
| Grafik `13:762`, `13:780` | `SpendingTrend` memakai tinggi plot 180, batang 20 dengan sela 4 dan bulatan atas 8. Grafik dihitung dari kelompok hari WIB dan mempunyai tombol yang membuka angka setiap kelompok. Lebar plot merespons viewport. Legenda tekstual, pilihan dompet dan kategori, serta rincian dengan persentase berasal dari fixture yang sama. |
| Tombol `2:7798` | `PrimaryButton` memakai 200 × 52 minimum dan radius 40. Filter dan kontrol segmen menyediakan target sentuh minimal 44. |
| Navbar `5:86` | Navigasi concave Financuy memakai FAB 74 pt. Dock mengambil ruang tersendiri sehingga ujung gulir tetap bisa dijangkau, dengan inset bawah sesuai viewport. |
| Tipografi `14:3753–3759` | Poppins SemiBold 32, 26, 24, 20, dan 16. Poppins Regular dan SemiBold 14 untuk isi. Tinggi baris 130%. Label kontrol, tanggal dan dock memakai 11–12. |

## Perbandingan visual

Starpay menempatkan kartu tinggi berornamen tepat di bawah header dan memakai daftar transaksi dengan divider. R3 mempertahankan proporsi carousel dan memberi ruang di atasnya untuk membedakan total saldo dengan dana bebas alokasi. Aksi keuangan mengisi area transfer, dan ringkasan arus kas bulanan mendahului transaksi terbaru. Statistik memakai susunan kontrol, arus bersih, tren, dan kartu ringkasan. Baris kategori yang sangat kecil tetap memiliki nilai Rupiah dan persentase, termasuk 0,362% pada contoh Kesehatan. Arus bersih November menampilkan −Rp750.000. Persentase tabungan berhenti pada keadaan belum tersedia saat pemasukan nol. Target 37% membaca alokasi fixture sepanjang periode.

Tema Terang memakai kanvas putih, tinta #212946 dan panel #F3F3FB. Tema Gelap memakai kanvas #181D31 dan panel baru #252D48, dengan teks #F6F3FC dan warna status yang diterangkan. Kartu mempertahankan permukaan lavender dan peach. Rasio teks sekunder di panel adalah 5,19:1 Terang dan 7,75:1 Gelap. Dua batang grafik terhadap kanvas mencapai masing-masing 5,23:1 dan 5,37:1 di Terang, serta 6,89:1 dan 9,13:1 di Gelap. Warna diterangkan oleh teks, tanda nominal dan nama seri.

Perbandingan memakai ukuran dan thumbnail audit, serta dua SVG kartu versi rekonstruksi sumber. Hasil ini adalah adaptasi, karena rendering lengkap dan berkas Figma asli belum tersedia. Tangkapan web tidak meniru bilah status atau indikator gestur iOS.

## Bukti render publik

| Layar | 375 × 812 | 390 × 844 |
|---|---|---|
| Beranda Terang | [375](../../media/starpay-r3/beranda-light-375.png) | [390](../../media/starpay-r3/beranda-light-390.png) |
| Beranda Gelap | [375](../../media/starpay-r3/beranda-dark-375.png) | [390](../../media/starpay-r3/beranda-dark-390.png) |
| Statistik Terang | [375](../../media/starpay-r3/statistik-light-375.png) | [390](../../media/starpay-r3/statistik-light-390.png) |
| Statistik Gelap | [375](../../media/starpay-r3/statistik-dark-375.png) | [390](../../media/starpay-r3/statistik-dark-390.png) |

Uji Chromium publik dan privat mencakup 320, 375, 390, dan 430 px dalam kedua tema, termasuk ukuran kartu, Poppins aktual, panjang rupiah, simulasi teks 150%, carousel, target sentuh, chart interaktif, filter kosong, nilai negatif, inset 59/34 dan clearance dock. Audit memakai Expo Design System, Native UI, Router dan panduan Lazyweb offline untuk hierarki, semantik grafik dan target sentuh. TypeScript, ESLint, 107 tes proyek, ekspor produksi web dan ekspor JavaScript Hermes iOS serta ekspor showcase lulus. Expo Doctor mencapai 18/20 karena skema Expo dan metadata React Native Directory gagal diakses. Bundle iOS memvalidasi JavaScript. Render iPhone fisik, VoiceOver dan Dynamic Type native masih terbuka. [Uji Chromium](../../../tests/browser/starpay_r3.py)

Tangkapan privat dengan ornamen tersedia untuk peninjauan lokal di Cloud. Material audit, vektor, WebP dan tangkapan sumber mengikuti status privat. Beranda dan Statistik produksi tetap berjalan dari implementasi P4.1.
