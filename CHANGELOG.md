# Catatan perubahan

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
