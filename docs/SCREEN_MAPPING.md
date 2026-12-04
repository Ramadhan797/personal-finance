# Pemetaan layar

Halaman Design + Prototype memiliki 17 frame utama. Ukuran dasar 390 × 844. Varian 115:302 dan 117:654 berukuran 390 × 931.

| Frame | Node | Tujuan Bahasa Indonesia dan status |
| --- | --- | --- |
| Home | 117:873 | Beranda, rute /. Sumber utama pratinjau. |
| Home | 70:797 | Varian Beranda dari menu. Ditunda. |
| Onboarding | 108:679 | Perkenalan. Ditunda. |
| Enter PIN | 108:526 | Masukkan PIN. Ditunda sampai kebijakan keamanan siap. |
| Cards | 3:132 | Dompet. Navigasi fase 1 membuka lembar ringkas. |
| User Profile | 103:49 | Profil. Lembar lokal menampilkan preferensi dasar. |
| Insight - Statistics | 117:1072, 117:1160, 117:1248 | Statistik, varian minggu, bulan dan tahun. Lembar fase 1 hanya menampilkan total kategori. |
| Insight - Statistics | 129:287 | Varian tujuan Income. Ditunda. |
| Insight - Statistics | 109:763, 115:302, 117:654 | Varian yang terhubung ke aksi Home atau detail. Judul frame sama; fungsi lengkap perlu validasi interaktif. |
| Insight - (New Plan) | 3:363 | Rencana tabungan baru. Ditunda. |
| Insight - Savings (Current Plan) | 3:491 | Rencana berjalan. Ditunda. |
| Insight - Savings (Edit Plan) | 3:610 | Ubah rencana. Ditunda. |
| Insight - Savings (Delete Plan) | 3:733 | Hapus rencana. Ditunda. |

## Layar yang tersedia pada Fase 2

| Layar | Rute dan adaptasi |
| --- | --- |
| Penyiapan dompet pertama | Gerbang onboarding dengan kartu saldo awal, pilihan tipe, warna dan ikon. Setelah tersimpan, Beranda terbuka. |
| Beranda | / mempertahankan tipografi, cincin, daftar, dan navigasi bawah. Saldo kini berasal dari buku persisten. |
| Pemasukan, pengeluaran dan koreksi | /transaksi untuk tambah atau edit berdasarkan ID; pembuatan kategori di dalam formulir mempertahankan draf. |
| Transfer antar-dompet | /transaksi?kind=transfer memakai pilihan dompet asal dan tujuan. |
| Detail dan hapus | /detail menampilkan nominal, waktu, dompet, kategori dan catatan; hapus memerlukan konfirmasi. |
| Riwayat | /riwayat mencari dan menyaring berdasarkan rentang tanggal WIB, jenis, kategori atau dompet. |
| Dompet dan kategori | /dompet, /kategori dan formulir masing-masing menyediakan pengelolaan aktif/arsip. |
| Statistik dan profil | /statistik menampilkan pengeluaran per kategori; /profil menyediakan pengaturan lokal dan pintasan. |

Layar editor dan pemilih yang belum memiliki frame khusus memakai permukaan gelap, radius kartu, sasaran sentuh dan aksen dari sistem desain. Efek yang tampil menggunakan komponen lintas platform. Tabel frame di atas mencatat pemetaan awal Fase 1.

## Statistik Fase 3A

Rute /statistik memperluas tujuan Insight dengan kartu arus kas, komposisi dan peringkat kategori, pengeluaran per dompet, perbandingan arus, tren dan perbandingan antarbulan. Baris kategori/dompet serta grafik membuka /riwayat dengan tanggal WIB, jenis dan pilihan yang sesuai. [Tangkapan layar produksi](media/fase-3a/)
