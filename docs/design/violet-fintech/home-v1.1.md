# V1.1 · Beranda Violet Fintech V2.0

Rute `/showcase/violet-home` menampilkan Beranda dengan data sintetis. Indeks showcase dan diagnostik V1 mengarah ke rute ini. Kontrol kontras dan tema tetap berada di diagnostik V1. Aksi Beranda membuka pratinjau lokal. Tombol mata menyembunyikan nominal saldo beserta label aksesibilitas nominalnya. [Handoff Page 2](README.md) · [Spesifikasi V1](foundation-v1.md)

## Kesetaraan terhadap referensi

Perbandingan terang dan gelap memakai SVG Beranda dalam arsip Page 2 yang tercatat di register sumber. Tabel memakai posisi pada viewport logis 390 × 844, dengan titik awal frame sebagai (0,0). [Register SVG](references/README.md)

| Elemen | Ekspor Page 2 | Beranda showcase |
| --- | --- | --- |
| Kontur saldo | x=26, y=168,74, 338 × 157,03 | x≈26, y≈168,73, 338 × 157,02 |
| Kotak tumpukan koin | x=244,51, y=142,71, 129,30 × 189,79 | x≈244,5, y≈142,72, 129,3 × 189,8 |
| Deret aksi | x=26/172/318, lebar 130, jarak 16 | Posisi dan ukuran dasar sama. Transfer tampak sebagian sampai carousel digulir |
| Kartu arus kas | x=26/203, y=638, 161 × 88 | x=26/203, y≈639, 161 × 88. Label dan nominal rata kiri. Sparkline di kanan bawah |
| Dock dan tombol tambah | Dock y=742, 390 × 102. Tombol x=158, y=707, 74 × 74 | Geometri dan posisi sama. Area kosong cekungan memperlihatkan kanvas |

Kanvas web mempunyai ruang awal 44 px supaya komposisi dapat dibandingkan dengan SVG. Bilah status dan indikator gestur berasal dari sistem saat dijalankan secara native. Tangkapan web memakai kanvas persegi. Detail ikon, bentuk ilustrasi, dan kurva sparkline dapat berbeda dari ekspor. Pada 320 px, nominal ringkasan memakai 15 pt dan saldo 22 pt agar tetap satu baris. Pada teks besar atau nominal panjang, kolom ringkasan dan konten kartu saldo ditumpuk untuk menjaga keterbacaan.

Kedua sparkline dibuat dari tujuh interval yang sama pada bulan Desember. Label nominal Rp22.700.000 dan Rp9.115.500 berasal dari penjumlahan seri masing-masing. Skala vertikal tiap sparkline dinormalisasi ke rentangnya sendiri. Nama aksesibel menyebut seri dan nilai Rupiah per interval. Pratinjau nominal panjang memperbesar semua interval dengan pengali yang sama, sehingga total tetap sama dengan penjumlahannya.

## Artwork dan hak distribusi

`src/showcase/violet/artwork.tsx` berisi empat ilustrasi vektor baru yang dibuat untuk Financuy pada V1.1. Bentuk dibangun dari elips, persegi membulat, gradien, serta goresan kustom untuk Rp, aksen, dan panah. Komposisi memakai motif dan ukuran dari handoff, dengan bentuk koin, objek pemasukan, dompet, uang kertas dan transfer yang digambar ulang dari awal. Asset V1.1 terpakai kembali melalui komponen `VioletArtwork`.

Artefak ini dibuat sebagai kontribusi proyek untuk dipakai dan didistribusikan bersama Financuy. SVG ekspor, path ilustrasi Nickelfox, gambar raster referensi, merek pihak ketiga, dan aset stok tidak dibundel. Izin grafis pada ekspor Page 2 tetap menjadi perkara terpisah. Entri ini tidak menetapkan lisensi terbuka baru untuk repositori atau memberi izin kepada pihak lain atas ekspor pihak ketiga. [Inventaris aset V0](asset-inventory.md)

## Kontras dan bukti

Palet Page 2 adalah default. Pilihan **Uji kontras** pada diagnostik V1 tidak mengubah tema. Pilihan bertahan ketika tema diganti, dan **Buka Beranda** meneruskannya ke rute pratinjau. Teks gelap pada kartu Pemasukan berlaku sebagai kandidat di kedua tema. Kandidat pada sapaan, label saldo, metrik dan seri keluar hanya mengubah varian terang. URL `?kontras=kandidat` dapat dipakai untuk reproduksi tanpa kontrol tambahan pada layar Beranda. Pada permukaan kartu arus kas terang, kontras sparkline pengeluaran naik dari 2,74:1 menjadi 4,13:1. Kandidat masih menunggu persetujuan. [Nilai kandidat](foundation-v1.md#kandidat-kontras-untuk-persetujuan)

| Tema 390 × 844 | Palet asli | Kandidat |
| --- | --- | --- |
| Terang | [Tangkapan](../../media/violet-v11/violet-home-light-original.png) | [Tangkapan](../../media/violet-v11/violet-home-light-contrast.png) |
| Gelap | [Tangkapan](../../media/violet-v11/violet-home-dark-original.png) | [Tangkapan](../../media/violet-v11/violet-home-dark-contrast.png) |

Kriteria Lazyweb lokal dipakai untuk mengevaluasi hierarki dan kesetaraan, kontras, data grafik, serta target interaksi. Uji Chromium mencakup lebar 320, 390, dan 430 px pada kedua tema, tampilan dan pembacaan Lato, carousel, tombol mata, fokus keyboard, nominal panjang, teks 150%, kontras dan inset simulasi. Pengujian native di iPhone tetap diperlukan untuk VoiceOver, Dynamic Type, dan safe area perangkat. [Uji peramban](../../../tests/browser/violet_home.py)
