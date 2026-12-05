# Catatan perubahan

## Fase 3C — Tabungan, utang dan piutang

- Target tabungan dapat menerima dan melepaskan alokasi dari beberapa dompet. Beranda membedakan saldo, cadangan, dana bebas dan kekurangan alokasi.
- Utang/piutang mendukung pencatatan saldo lama, pencairan terkonfirmasi, cicilan manual, bunga, biaya, pembayaran sebagian/penuh, pembatalan, arsip dan jatuh tempo.
- Riwayat dompet menunjukkan mutasi pokok. Analitik dan anggaran mengikuti bunga serta biaya melalui transaksi tertaut. SQLite v4 dan IndexedDB v3 mempertahankan buku dan anggaran lama.

## Fase 3B — Anggaran

- Tambah, ubah, arsipkan dan pulihkan batas keseluruhan, batas kategori bertingkat dan batas per dompet. Pilih periode harian, mingguan, bulanan, tahunan atau khusus dan aktifkan perpanjangan sesuai kebutuhan.
- Periksa pemakaian, sisa, perkiraan batas harian, ambang peringatan dan pengeluaran yang membentuk setiap angka. Riwayat mempertahankan batas periode lama dan mencerminkan transaksi yang dikoreksi.
- SQLite v3 dan IndexedDB v2 menambahkan penyimpanan anggaran dengan perlindungan konflik edit dan peringatan unik per periode. Memulihkan anggaran pada hari pengarsipan mempertahankan periode berjalan.

## Fase 3A — Statistik keuangan

- Menambahkan ringkasan arus kas, rasio tabungan, peringkat kategori dan dompet, tren serta perbandingan bulan pada buku lokal.
- Menambahkan filter periode WIB, kategori dan dompet serta akses ke riwayat sesuai pilihan grafik.

## Fase 2 — Buku keuangan lokal

- Menambahkan onboarding, pengelolaan beberapa dompet dan kategori bertingkat, pencatatan pemasukan/pengeluaran, transfer atomik, koreksi saldo dan riwayat dengan filter WIB.
- Memigrasikan buku SQLite v1 ke v2 sambil mempertahankan hubungan historis. Menambahkan IndexedDB untuk pratinjau browser dan memisahkan mode demo eksplisit.
- Mencegah pengiriman ulang formulir lama menimpa perubahan tab lain. Menambahkan uji penerimaan SQLite serta browser dan dokumentasi aturan saldo negatif, arsip, dan penamaan.

## 0.1.0 — Fondasi

- Beranda berbahasa Indonesia dengan saldo, arus kas, komposisi pengeluaran, rincian dan navigasi bawah.
- Fixture pengembangan dan simulasi input terpisah dari data rilis.
- Basis data SQLite lokal versi 1, kategori dinamis, dompet, riwayat transaksi, dan pengujian migrasi.
- Kontrak asisten lokal, konfigurasi SecureStore serta Local Authentication, peta desain dan panduan build iOS.
