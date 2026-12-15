# Peta 32 frame P2.1 ke produksi

Seluruh pasangan Terang/Gelap diperiksa terhadap SVG dan pratinjau 390 × 844. Nomor di bawah menunjuk nama basis file di masing-masing folder `SVG/Light` dan `SVG/Dark`. Setiap pasangan mempertahankan susunan teks, slot ilustrasi dan geometri. Warna berubah sesuai peran. Rute diperiksa di `src/app` pada baseline. Tanda **dock** menunjukkan frame yang menggambarkannya.

| ID dan dua frame | Produksi yang dapat dipetakan | Isi yang terlihat dan batas implementasi |
|---|---|---|
| 01 Beranda · Terang/Gelap | `/` | **Dock.** Saldo, empat aksi, arus kas, aktivitas. Saldo dan riwayat dari buku. Nama/ilustrasi Finny serta penempatan statistik mengikuti persetujuan. |
| 02 Statistik · Terang/Gelap | `/statistik`, rincian melalui `/riwayat` | **Dock.** Periode, donut pengeluaran, dua kartu arus, target aktif dan insight. Gabungan target dan insight di posisi ini adalah usulan; data target tersedia di `/target`. |
| 03 Tabungan · Terang/Gelap | `/target`, `/target-detail`, `/target-form`, `/alokasi` | **Dock.** Ringkasan, dua target, pencapaian. Target dan alokasi sudah berjalan. Lencana, misi dan hadiah adalah konsep. |
| 04 Asisten AI · Terang/Gelap | `/asisten` | Composer, saran cepat, grafik historis. Mode draf, insight, dan perencanaan yang sudah ada mengikuti ketersediaan penyedia lokal dan konfirmasi. Panel grafik merupakan usulan presentasi historis. |
| 05 Dompet · Terang/Gelap | `/dompet`, `/dompet-form` | **Dock.** Total saldo, daftar dompet, tambah. Pertahankan data dinamis, saldo awal, edit dan pengarsipan. |
| 06 Detail Dompet · Terang/Gelap | `/riwayat?wallet=<id>`, `/dompet-form`, `/transaksi?kind=transfer` | Hero saldo, arus bulan, aktivitas, CTA transfer. Detail adalah komposisi usulan. Parameter filter aktif pada riwayat, dan transfer tidak menerima prapilih dompet dari rute saat ini. |
| 07 Riwayat · Terang/Gelap | `/riwayat`, `/detail` | **Dock.** Cari, filter jenis/dompet/rentang, daftar berkelompok tanggal dan pemuatan lanjutan. Pertahankan edit, detail, hapus dan kembali. |
| 08 Tambah Transaksi · Terang/Gelap | `/transaksi` dan parameter `id` saat edit | Segmen Pemasukan/Pengeluaran/Transfer, nominal, kategori, dompet, tanggal, catatan, simpan. Frame memperlihatkan pengeluaran. |
| 09 Transfer · Terang/Gelap | `/transaksi?kind=transfer` | Asal dan tujuan berbeda, nominal dan CTA. Transfer tetap atomik dan tidak masuk arus pemasukan/pengeluaran. |
| 10 Anggaran · Terang/Gelap | `/anggaran`, `/anggaran-form`, `/anggaran-detail`, `/anggaran-riwayat` | **Dock.** Total periode dan progres kategori. Tangani kosong/kelebihan anggaran. |
| 11 Utang & piutang · Terang/Gelap | `/kewajiban`, `/kewajiban-form`, `/kewajiban-detail`, `/pembayaran` | **Dock.** Total, kartu hutang/piutang, segmen, daftar dan jadwal jatuh tempo. Hubungkan ke data pembayaran dan kalender yang ada. |
| 12 Profil · Terang/Gelap | `/profil`, `/kategori`, `/pin`, `/cadangan`, `/csv`, `/pdf` | **Dock.** Profil, tema, kategori, keamanan, cadangan dan ekspor. Ilustrasi tidak menyiratkan akun cloud. |
| 13 Onboarding · Terang/Gelap | `LedgerProvider` → `WalletForm first` | Pengenalan Finny dan CTA dompet pertama merupakan susunan usulan di gerbang buku awal. Pembuatan dompet sudah berfungsi. |
| 14 PIN · Terang/Gelap | `PinGate` di `_layout` | Layar buka aplikasi dengan PIN enam digit. Pertahankan input aman, percobaan dan fallback. PIN adalah gerbang akses aplikasi. |
| 15 Face ID · Terang/Gelap | `/pin` dengan `SessionSettings`, autentikasi lewat `PinGate` | Keamanan perangkat, PIN, Face ID, kunci otomatis. Makna kontrol mengikuti kemampuan platform dan kebijakan sesi yang sudah ada. |
| 16 Rencana Keuangan · Terang/Gelap | `/` (`PlanningSummary`), `/anggaran`, `/target`, `/kewajiban`, `/jadwal` | **Dock.** Hub lintas rute dengan tautan ke fitur yang sudah ada. Rute hub mandiri masih usulan. |

## Layar dan state lanjutan tanpa frame

- Pencarian/filter tanpa hasil, loading, gagal/batal, daftar kosong, data padat, penghapusan dan pemulihan. Periksa kondisi edit, arsip, nominal panjang, zona waktu, kalender dan kategori dinamis.
- Layar sekunder yang sudah tersedia mencakup `/detail`, `/dompet-form`, form/detail/riwayat Anggaran, form/detail Target dan Alokasi, form/detail Kewajiban dan Pembayaran, `/tagihan`, `/jadwal` beserta form/detail, `/kalender`, `/kejadian`, `/kategori` dan `/kategori-form`, `/cadangan`, `/csv`, dan `/pdf`. Tentukan tampilan setiap state sebelum migrasi layar terkait.
- Pertahankan PIN lama/salah, lockout, background/resume, gagal atau batal biometrik, PIN nonaktif/ubah, pemulihan, serta platform tanpa Face ID. Pertahankan peringatan penggantian data cadangan dan izin ekspor.
- Untuk Asisten, desain state provider tidak tersedia, saran belum lengkap, draf usang, gagal, batal dan konfirmasi. Grafik yang tampil di pack harus tetap diberi label historis.
- Streak, XP, misi, level, lencana, hadiah, forecasting AI dan notifikasi proaktif pada mockup adalah konsep. Tunda aktivasi dan klaim fungsi. Pengingat/jadwal yang sudah tersedia mengikuti perilaku produksi.
