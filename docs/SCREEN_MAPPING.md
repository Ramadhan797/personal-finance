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

## Anggaran Fase 3B

| Layar | Rute | Fungsi |
| --- | --- | --- |
| Beranda | `/` | Ringkasan batas keseluruhan, peringatan dan pintasan **Lihat anggaran** |
| Anggaran saya | `/anggaran` | Kartu penggunaan aktual, filter jenis periode dan akses arsip |
| Tambah / Ubah anggaran | `/anggaran-form` | Nama, nominal, kategori dan dompet dari buku, kalender, perpanjangan serta empat pilihan ambang. Parameter `id` membuka editor |
| Detail anggaran | `/anggaran-detail` | Sisa, kelebihan, jumlah hari, batas harian, arsip/pulih dan riwayat |
| Riwayat anggaran | `/anggaran-riwayat` | Enam periode selesai per halaman dengan batas historis, pemakaian terkoreksi, dan peringatan tercatat |
| Transaksi periode ini | `/riwayat` | Membuka pengeluaran periode terpilih, termasuk turunan kategori dan filter dompet dari aturan tersebut |

Layar anggaran memperluas komponen Fase 2 dengan tipografi, palet dan kartu gelap yang sama. [Tangkapan layar pada kedua ukuran iPhone](media/fase-3b/)


## Target, utang dan piutang

| Rute | Tindakan |
| --- | --- |
| `/` | Kartu Perencanaan menampilkan saldo aktual, alokasi, dana bebas, kekurangan per dompet, serta sisa utang/piutang |
| `/target` dan `/target-form` | Daftar aktif/arsip, tambah dan edit target, pilihan ikon/warna, prioritas, tenggat serta dompet |
| `/target-detail` | Progres, estimasi bulanan, alokasi per dompet dan status. Pilihan riwayat memperlihatkan alokasi dan penarikan |
| `/alokasi` | Tambah atau tarik dana dengan nominal, dompet sumber dan konfirmasi |
| `/kewajiban` dan `/kewajiban-form` | Daftar dan formulir utang atau piutang. Pencairan baru menampilkan konfirmasi mutasi dompet |
| `/kewajiban-detail` | Detail pokok, pihak, cicilan, jatuh tempo, arsip/pulih dan riwayat pembayaran dengan edit/pembatalan |
| `/pembayaran` | Catat atau edit pembayaran, pisahkan pokok, bunga dan biaya, lalu tinjau sebelum simpan |
| `/riwayat` dan `/detail` | Mutasi pokok terhubung ke kewajiban. Detail transaksi bunga/biaya membuka pembayaran sumber |

Layar memakai komponen formulir, kartu dan navigasi proyek. [Tangkapan layar produksi dengan data sintetis](media/fase-3c/)

## Jadwal dan kalender

| Layar | Rute | Tindakan |
| --- | --- | --- |
| Transaksi berulang | `/jadwal` | Lihat daftar aktif dan arsip, pilih jadwal atau buat jadwal |
| Tambah dan edit jadwal | `/jadwal-form` | Pilih jenis, nominal, dompet, kategori atau kewajiban, interval, pengingat dan mode |
| Detail jadwal | `/jadwal-detail` | Jeda, aktifkan kembali, arsipkan atau buka riwayat |
| Langganan saya | `/jadwal?subscriptions=1` | Lihat tanggal tagihan dan estimasi biaya bulanan/tahunan |
| Kalender keuangan | `/kalender` | Pindah bulan dan pilih tanggal untuk membuka agenda harian |
| Tagihan mendatang | `/tagihan` | Lihat pemasukan, tagihan dan cicilan serta proses sisa antrean |
| Tinjau kejadian | `/kejadian` | Ubah tanggal/nominal aktual, konfirmasi atau lewati |
| Riwayat pembayaran terjadwal | `/jadwal-detail` dengan parameter `history=1` dan ID jadwal | Telusuri status, metode pencatatan serta transaksi atau pembayaran terkait |

Beranda menampilkan ringkasan agenda, pengingat dan estimasi langganan aktif. Layar baru memakai kartu, token warna, formulir dan tipografi aplikasi. [Tangkapan Chromium pada dua ukuran layar](media/fase-3d)
