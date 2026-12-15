# P3 · Fondasi Soft Playful Fintech

Beranda demo berada di `/showcase/soft-playful`, tersedia dari indeks showcase. Data lokal sintetis mencakup saldo, ringkasan pemasukan dan pengeluaran, arus kas enam bulan, aktivitas dan target tabungan. Aksi dan tujuan dock menyediakan panel pratinjau lokal. Detail arus kas memakai segmen, dan panel Statistik memperlihatkan donut kategori serta progres target. Penggantian tema mengikuti konteks showcase dan dapat dicoba dari panel Profil.

| Elemen | P2.1 dan ekspor web 390 × 844 |
|---|---|
| Hero organik | x20, y120; 350 × 170 |
| Slot Fluent Fox | x245, y121; 125 × 133 |
| Empat aksi | x20, y342; 350 × 73 |
| Panel arus kas | x20, y453; 350 × 91 |
| Dua baris aktivitas | x20, y573; 350 × 132 |
| Dock concave dan FAB | Dock x0, y742; 390 × 102. FAB x158, y707; 74 × 74. |

Fondasi memakai ulang pemuatan Lato, pembungkus inset dan komponen gradien Violet. SVG P2.1 menjadi acuan kontur hero dan dock. Dalam implementasi, 320 px atau teks besar memecah empat aksi menjadi dua kolom, sementara mode teks besar dan nominal panjang menumpuk ringkasan dan menyembunyikan ilustrasi hero demi ruang teks. Web memakai ruang atas minimal 44 px untuk perbandingan. Chrome iOS berasal dari sistem. Ukuran keterangan grafik meningkat ke 12 pt sehingga ringkasan dapat memakai dua baris. Ikon kategori diganti dengan arah transaksi Lucide. Slot lonceng dikosongkan karena asetnya tidak tercatat di manifest.

## Aset dan kontras

Fluent Fox 3D dari Microsoft berlisensi MIT dan ditampilkan sebagai kandidat sementara. PNG didistribusikan dari artefak yang dicatat dalam manifest, termasuk saat diekspor untuk web dan iOS. Ikon Lucide menggunakan dokumen SVG asli sebagai sumber inline dan memakai warna tema melalui `currentColor`. Pemberitahuan MIT/ISC dan OFL tersedia juga di Profil → Lisensi aset. [Manifest](ASSET_MANIFEST.json) · [Lisensi](ASSET_LICENSES.md)

Pratinjau menampilkan kandidat kontras secara default. `?kontras=referensi` memperlihatkan pilihan warna dari P2.1 untuk perbandingan.

- Hero Terang mulai dari `#8556B7`, meningkatkan rasio putih dari 3,38:1 ke 5,23:1 pada stop awal. Gradien hero Gelap tetap memakai warna P2.1.
- Batang nonaktif memakai violet lebih gelap di Terang (3,47:1 terhadap panel) dan violet lebih terang di Gelap (3,66:1). Grafik menyebut nilai Rupiah bulanan dalam label aksesibel; bulan terakhir juga dibedakan melalui bobot teks.
- Segmen donut dipisahkan agar celah bertahan saat memakai ujung bundar. Palet kandidat memberi masing-masing seri rasio setidaknya 3:1 terhadap panel di kedua tema. Legenda menampilkan kategori, persentase dan Rupiah.

## Bukti dan pengujian

- [Terang · 390 × 844](../../media/soft-playful-p3/soft-playful-light.png)
- [Gelap · 390 × 844](../../media/soft-playful-p3/soft-playful-dark.png)

Chromium menguji 320, 390 dan 430 px pada kedua tema, termasuk teks simulasi 150%, saldo panjang, font Lato aktual, byte aset, kontras, tombol mata, panel Statistik, serta safe area dan jarak dari dock. Audit memakai kriteria Lazyweb offline untuk hierarki, target sentuh, data grafik dan aksesibilitas. Screenshot dari ekspor web. Dynamic Type, VoiceOver, ketajaman ilustrasi dan inset pada iPhone masih perlu diverifikasi. [Uji Chromium](../../../tests/browser/soft_playful.py)

TypeScript, ESLint, 105 tes repositori, ekspor web produksi dan showcase serta ekspor bundle JavaScript Hermes iOS lulus. Expo Doctor mencapai 18/20. Pemeriksaan skema Expo dan metadata React Native Directory terhambat akses jaringan Cloud. Tahap ini terbatas pada showcase. Build EAS dan migrasi layar produksi berada di luar P3.
