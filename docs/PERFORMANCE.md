# Kinerja Fase 6B.1

Pada 10.000 transaksi, median waktu dari tombol **Lihat riwayat** hingga frame pertama daftar turun 90,5%. Durasi median tujuh simulasi asisten yang dijalankan berurutan di Node turun 96,6%. Perubahan waktu startup dan baca basis data bervariasi menurut ukuran buku.

Basis aplikasi `17f90599d912c298fb192e7a6a727004efcc7dcc`, checkpoint alat ukur `2a3abebb8982cb97616024bffb2f1a1521a4fc19`, implementasi `80e1ac2065186f3806b2086ba04cd48cf0662379`. Setiap sel berikut berisi **median / P95** dalam milidetik.

| Operasi | 1.000 sebelum | 1.000 sesudah | 10.000 sebelum | 10.000 sesudah |
| --- | ---: | ---: | ---: | ---: |
| Navigasi awal hingga Beranda, Chromium | 1.062,5 / 1.117,8 | 1.112,9 / 1.127,3 | 1.099,3 / 1.170,3 | 1.062,3 / 1.139,8 |
| Baca snapshot IndexedDB saat startup | 4,6 / 8,3 | 4,1 / 6,2 | 17,4 / 19,0 | 18,3 / 21,7 |
| Buka riwayat dari Beranda, Chromium | 436,5 / 601,6 | 343,0 / 350,7 | 3.636,6 / 3.896,8 | 343,9 / 345,8 |
| Baca snapshot SQLite, Node | 1,658 / 5,386 | 1,631 / 2,078 | 15,606 / 43,143 | 15,351 / 51,327 |
| Ringkasan buku di memori | 0,382 / 0,637 | 0,325 / 0,641 | 2,302 / 12,438 | 2,041 / 3,306 |
| Analitik bulan berjalan | 0,921 / 2,703 | 0,326 / 0,705 | 5,320 / 6,502 | 0,966 / 1,381 |
| Parser deterministik | 0,143 / 0,313 | 0,104 / 0,208 | 0,064 / 0,161 | 0,062 / 0,147 |
| Pertanyaan pengeluaran terfilter | 0,698 / 1,451 | 0,388 / 0,597 | 5,488 / 6,338 | 0,806 / 1,104 |
| Tujuh simulasi berurutan | 4,175 / 5,099 | 0,382 / 0,836 | 40,659 / 41,844 | 1,373 / 1,945 |

## Temuan dan keputusan

- **Riwayat.** Sebelumnya React memasang seluruh transaksi setiap kali daftar dibuka. Untuk 10.000 transaksi, DOM awal berisi 10.005 tombol baris termasuk lima di Beranda. Sesudah memakai satu FlatList, jumlahnya 19 pada kedua ukuran buku. Jendela berkembang dan bergeser saat pengguna menggulir. Pencarian tetap mencakup seluruh buku, mutasi pokok tetap di bagian tersendiri, dan pemilihan transaksi memakai ID stabil.
- **Perhitungan berulang.** Dalam pemeriksaan terpisah dengan penghitung panggilan Chromium DevTools, membuka Beranda pada 10.000 transaksi memanggil `overview` dua kali sebelum perubahan dan satu kali sesudahnya. Tiga kali buka-tutup panel filter Statistik pada periode tetap sebelumnya memanggil `analyze` enam kali, kemudian nol. Membuka Statistik tetap menghitung laporan. Ringkasan dan buku disimpan bersama dalam provider yang dilepas saat sesi terkunci. Statistik mengikuti pergantian hari provider dan menghitung kembali saat data atau filter berubah.
- **Tanggal.** Tren menghitung awal hari WIB secara numerik. Pemeriksaan transaksi masa depan pada simulasi membandingkan timestamp dengan awal hari berikutnya. Cara ini menghindari format dan penguraian string tanggal per transaksi. Tes mencakup milidetik sebelum/saat tengah malam, Februari kabisat dan waktu sebelum epoch Unix.
- **Persistensi.** Setiap startup browser terukur membaca buku satu kali. SQLite membaca seluruh koleksi dalam satu transaksi konsisten. P95 SQLite untuk 10.000 entri naik dari 43,143 ke 51,327 ms pada implementasi adapter yang sama. Variasi ini, juga hasil parser yang kodenya sama, membatasi kesimpulan atas selisih kecil. Pengujian menggunakan jalur baca, tulis atomik, dan gerbang sesi yang sudah ada.
- **Liquid Glass dan ukuran unduhan.** Chromium memverifikasi bilah navigasi memakai latar solid dengan CSS `backdrop-filter: none`. Pada iOS yang mendukung efek, satu GlassSurface pada bilah merender satu GlassView dengan empat tombol. Biaya komposisi UIKit, frame yang terlewat saat gulir, dan konsumsi daya memerlukan Instruments pada iPhone. Kedua ekspor menghasilkan 39 berkas JS. Total mentah berubah dari 3.022.998 menjadi 3.023.852 byte (+854), gzip per berkas dari 1.010.370 menjadi 1.010.764 byte (+394). JS yang dimuat untuk Beranda berubah dari 1.394.322 menjadi 1.394.511 byte. Ukuran ini mencakup kode aplikasi dan pustaka pada ekspor web.

## Metode dan reproduksi

Linux x86-64 di VM Xeon Platinum 8573C, tiga vCPU terlihat, kuota cgroup dua CPU, memori cgroup 8 GiB. Node 24.22.3, Chromium 156.0.8078.79 headless, Expo SDK 58.1.2. Kedua versi memakai konfigurasi produksi, dependensi, viewport dan prosedur yang sama. Semua buku sintetis dan semua profil browser sementara.

1. Jalankan `node scripts/measure-assistant.mjs` dan `node scripts/measure-sqlite.mjs`. Untuk membandingkan dengan aplikasi awal, gunakan salinan skrip akhir pada checkout awal. Masing-masing operasi memakai lima pemanasan dan 31 sampel. SQLite memakai berkas lokal terpisah per ukuran, koneksi terbuka, cache OS hangat, dan fungsi repositori `readBook`. Waktu migrasi dan pembuatan data di luar pengukuran. Pengukuran ini memakai adapter pengujian Node SQLite. [Komposisi buku dan skenario asisten](LOCAL_ASSISTANT.md)
2. Jalankan `npm run export:web`, layani `dist` dari HTTP lokal dengan fallback rute ke `index.html`, lalu jalankan `python tests/browser/measure_performance.py --url http://localhost:3000`. Gunakan `--check-window` pada versi akhir untuk memeriksa gulir, pencarian dan tautan ke detail transaksi tertua.
3. Browser memakai 390 × 844, skala 2, cache HTTP dimatikan, halaman baru tiap pengulangan dalam proses Chromium yang sudah berjalan. Buku terdiri atas satu dompet, satu pemasukan per empat transaksi dan tiga pengeluaran. Startup dihitung dari awal navigasi sampai frame setelah Beranda terpasang. Waktu IndexedDB merupakan bagian dari startup, dari `get('lokal')` sampai transaksi selesai. Waktu riwayat termasuk pemuatan kode rute dan transisi navigasi. Jumlah baris dihitung sesudah frame pertama. Satu pemanasan diikuti sembilan sampel per ukuran. P95 browser adalah sampel tertinggi menurut metode peringkat terdekat, sehingga sensitif terhadap variasi VM.
4. Pengukuran waktu dilakukan terpisah dari penghitungan panggilan DevTools. Dalam pengukuran panggilan, buka ulang Beranda, buka Statistik, lalu tekan **Filter** dan **Tutup filter** tiga kali tanpa mengubah pilihan. Ambil selisih penghitung setelah setiap tahap.

Verifikasi fungsional meliputi 68 tes Node/SQLite, filter dan urutan riwayat, gulir, drill-down Statistik, simulasi luring, kunci PIN, pemulihan dengan rollback dan konflik lintas tab. Dua alur transaksi dan statistik diuji pada 390 × 844 serta 375 × 812. Startup aplikasi terpasang, pembacaan lewat Expo SQLite, perilaku daftar pada Hermes dan rendering Liquid Glass masih memerlukan pengukuran pada iPhone fisik.
