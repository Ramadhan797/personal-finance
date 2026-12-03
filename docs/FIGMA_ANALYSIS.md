# Analisis Expensify

Sumber pemeriksaan adalah arsip lokal “Expensify - Budget Tracker App (Community).fig”. Metadata, pohon node, parent, ukuran, paint, teks, dan tujuan interaksi dibaca dari canvas.fig. Pratinjau kecil di dalam arsip dipakai untuk melihat susunan umum. Akses MCP daring terakhir ditolak. Pemeriksaan ini tidak memerlukan koneksi ke file daring.

## Home dan komponen

Home 117:873, 390 × 844, menandai awal Flow 1. Frame memuat judul Welcome, label Available Balance, nominal, tiga indikator persentase, bagian My transactions, dan navigasi empat ikon. Ada dua grup Transactions yang bertumpuk pada koordinat yang sama. Teks Shell dan mata uang berbeda muncul pada beberapa lapisan. Jumlah lapisan bukan ukuran jumlah transaksi yang tampak.

| Elemen | Bukti lokal | Penerapan |
| --- | --- | --- |
| Latar dan panel | Home #141326; bidang Subtract #262450 | Kanvas gelap, panel transaksi nila |
| Sorotan | Elips #E84040; label saldo #E3B53C | Cahaya hangat di header, label saldo emas |
| Indikator | Tiga dasar 89 × 89 dalam grup lebar 332; persentase DM Sans 16 | Cincin responsif berisi proporsi pengeluaran per kategori. Makna kategori adalah keputusan produk. |
| Daftar | Kartu 350 × 80 pada x=20, langkah vertikal 88, radius 20; beberapa variasi radius 50 | Jarak kartu 8, margin 20, strip warna dan identitas pedagang |
| Aksen | Strip #E3B53C → #E36E3C, #00C2CB → #00A6C2, #A858EE → #6C40D9 | Aksen emas, sian, ungu; label dan tanda aljabar tetap terbaca |
| Teks | Welcome memakai Syne 20; saldo DM Sans 24; label 14; bagian 16; nominal baris 13; simbol + Poppins 24 | Syne dan DM Sans lokal. Angka saldo dibesarkan untuk hierarki dan tombol + berupa ikon. |
| Navigasi | Hamburger 24 × 24, simbol Home, Wallet, Insight, User; grup bawah mulai y=724 | Ikon garis buatan proyek, empat tujuan dengan label Indonesia |
| Tambah | Salah satu baris memuat kontrol + melingkar 44 × 44 dengan gradasi hangat | Kontrol 44 ditempatkan di header transaksi agar mudah ditemukan |

Alur yang dapat dilacak meliputi Onboarding → Enter PIN → Home, Home → Cards/Statistik/Profil, statistik mingguan → bulanan/tahunan, serta rencana berjalan → edit/hapus. Pada Home, hamburger menuju varian Home 70:797. Grup Week dan salah satu baris membuka varian Insight. Hubungan ini dibaca dari target node. Interaksi prototype penuh belum diputar atau diuji pada perangkat.

## Adaptasi dan hak aset

Nama layar, tanggal, label, nominal, dan pemisah ribuan disesuaikan untuk Indonesia. Ringkasan pemasukan/pengeluaran, simulasi input, label kategori, monogram, dan panel ringkas merupakan adaptasi fase pertama. Navigasi serta lembar modal dipetakan di SCREEN_MAPPING.md.

Metadata arsip tidak menetapkan izin redistribusi untuk ilustrasi, logo pedagang atau file sumber. Lisensi spesifik templat belum terverifikasi. Tidak ada bitmap, path vektor, atau salinan .fig dari templat yang disertakan. Ikon dibuat dalam kode. Screenshot dokumentasi berasal dari aplikasi. Font DM Sans dan Syne berasal dari paket Google Fonts terpisah, masing-masing berlisensi SIL OFL 1.1; salinan lisensi disimpan di docs/licenses.
