# P4.1 · Integrasi Beranda produksi

Rute `/` memakai palet, Lato, gradien organik, grid, grafik dan dock Soft Playful yang dibagikan dengan showcase P3. Beranda memakai snapshot buku dari `useHome` dan utilitas Rupiah yang sudah ada. Form Tambah Transaksi menerima jenis awal dari pintasan, lalu memakai validasi dan commit yang sama dengan form sebelumnya.

| Nilai | Definisi |
|---|---|
| Total saldo dompet | Saldo buku seluruh riwayat dari `overview`, termasuk saldo awal serta dampak transaksi, koreksi, utang dan piutang sesuai perhitungan yang sudah ada. |
| Dana bebas alokasi | Saldo dompet dikurangi dana yang dialokasikan untuk target, memakai `funds`. Nilai negatif tetap tampak bila alokasi melebihi saldo. |
| Arus kas bersih | Pemasukan dikurangi pengeluaran per bulan WIB. Bulan berjalan sampai akhir hari ini WIB. Transfer dan koreksi saldo dikecualikan. Grafik mempertahankan enam posisi bulan, termasuk bulan tanpa transaksi. Nilai negatif berada di bawah garis nol. |

Tombol mata mengganti nominal di hero dan aktivitas, melepas grafik beserta label angkanya dari pohon aksesibilitas, serta menampilkan tautan tanpa ringkasan nominal untuk bagian bawah. Kontrol tersebut berlaku selama Beranda terpasang. Rute tujuan mempertahankan perilakunya sendiri.

## Perbandingan 390 × 844

| | Terang | Gelap |
|---|---|---|
| P3 showcase | [P3 Terang](../../media/soft-playful-p3/soft-playful-light.png) | [P3 Gelap](../../media/soft-playful-p3/soft-playful-dark.png) |
| P4.1 produksi, data sintetis | [P4.1 Terang](../../media/soft-playful-p41/beranda-produksi-light.png) | [P4.1 Gelap](../../media/soft-playful-p41/beranda-produksi-dark.png) |

Tangkapan P4.1 berasal dari ekspor web produksi dengan dompet dan transaksi contoh yang dibuat lewat formulir di konteks Chromium sekali pakai, pada 15 Desember 2026 WIB. P3 memakai ruang atas 44 px untuk membandingkan mockup. P4.1 memakai inset aktual, sehingga ruang atas berbeda pada browser desktop. Judul netral dan pintasan Kalender menggantikan avatar. Hero tampil tanpa ilustrasi dengan ruang untuk nominal panjang, dana bebas dan periode. Tautan Asisten menempati sisi kanan judul Aksi cepat. Spasi setelah grafik menjadi 8 pt sebelum baris judul berikutnya tanpa margin negatif. FAB tetap 74 pt dan dock berada di luar area gulir. Dock rute lain berada di luar migrasi ini.

Kontras kandidat P3 tetap dipakai. Putih di stop awal gradien Terang mencapai 5,23:1. Batang nonaktif memiliki rasio 3,47:1 di Terang dan 3,66:1 di Gelap terhadap panel. Delapan ikon kategori Lucide berasal dari commit `be85796d945d8cdbda1a65a811d5ed3fb1dc423f`. Manifest mencatat URL, atribusi, checksum dan lisensi ISC atau MIT per ikon. Notice Lucide dan SIL OFL Lato dapat dibaca dari Beranda. Fluent Fox 3D tetap tersedia di showcase sebagai kandidat maskot. [Manifest](ASSET_MANIFEST.json) · [Lisensi](ASSET_LICENSES.md)

## Verifikasi

- TypeScript, ESLint dan 107 tes otomatis. Tes baru mencakup batas bulan dan tahun WIB, tanggal mendatang, bulan kosong, transfer dan koreksi.
- Chromium menguji 320, 390 dan 430 px dalam kedua tema, nominal panjang dengan teks simulasi 150%, safe area, jangkauan konten di atas dock, privasi visual dan aksesibilitas, transaksi pemasukan/pengeluaran, transfer, navigasi serta persistensi setelah muat ulang. Showcase P3 juga lulus pemeriksaan regresi dan integritas aset.
- Ekspor web produksi serta bundle JavaScript Hermes iOS. Expo Doctor mencapai 18/20 karena skema Expo dan metadata React Native Directory memerlukan akses jaringan yang gagal di Cloud.

VoiceOver, Dynamic Type native, dan inset iPhone fisik masih perlu verifikasi perangkat. Persetujuan akhir maskot berada di luar P4.1.
