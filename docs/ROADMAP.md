# Peta jalan

1. **Fondasi.** Implementasi Beranda Expo, token dari arsip desain, data demo terisolasi, format id-ID, skema dan migrasi SQLite.
2. **Buku transaksi lokal (diimplementasikan pada Fase 2).** Onboarding membuat dompet pertama. Tambah, ubah, dan arsipkan dompet serta kategori pemasukan/pengeluaran dengan ikon, warna dan subkategori. Validasi dan simpan transaksi secara atomik. Implementasikan transfer tanpa penghitungan ganda. Uji tutup/buka aplikasi, mode pesawat dan migrasi berisi data pada iPhone.
   Gerbang berikutnya adalah uji build Release pada iPhone: mode pesawat, peluncuran ulang, dan migrasi dari v1 berisi data sintetis.
3. **Statistik dan perencanaan.** Filter periode dengan batas waktu Jakarta, anggaran, target tabungan, utang/piutang, dan transaksi berulang yang aman terhadap pengulangan proses.
4. **Keamanan dan portabilitas.** PIN, Face ID, kebijakan penguncian dan pemulihan, backup berversi, validasi restore, serta ekspor CSV/PDF yang dipicu pengguna.
5. **Asisten lokal.** Ukur ukuran unduhan, lisensi, penggunaan memori, latensi dan kualitas Bahasa Indonesia pada iPhone terlama yang didukung. Hubungkan provider ke formulir usulan sebelum konfirmasi manual.
6. **Penyempurnaan iOS.** Tambahkan Liquid Glass selektif dengan fallback dan Reduced Transparency, uji VoiceOver, penandatanganan, distribusi, serta peluncuran pertama tanpa jaringan.

### Posisi setelah Fase 3B

Analitik (3A) dan anggaran persisten (3B) tersedia di cabang `feat/analytics-planning`. Gerbang perangkat berikutnya adalah migrasi buku SQLite v2 ke v3 pada iPhone fisik, penutupan paksa dan buka ulang dalam mode pesawat, serta pergantian periode saat aplikasi kembali aktif. Fase 3C dapat melanjutkan dari skema v3 untuk target tabungan dan utang/piutang. Transaksi berulang dijadwalkan untuk 3D.


### Posisi setelah Fase 3C

Target tabungan, alokasi virtual, utang/piutang dan pembayaran manual tersedia pada skema SQLite v4 dan IndexedDB v3. Fase 3D dapat memakai perintah pembayaran dan ID kejadian stabil untuk cicilan berulang, setelah kebijakan pemrosesan kejadian terlewat disepakati. Pengujian iPhone fisik masih mencakup migrasi dari v3, penggunaan dalam mode pesawat, penghentian paksa saat menulis, peluncuran ulang, serta keterbacaan VoiceOver.

### Posisi setelah Fase 3D

Cabang Fase 3 memuat statistik, anggaran, target tabungan, utang/piutang, pemasukan dan pengeluaran berulang, langganan, cicilan serta kalender. Verifikasi otomatis, SQLite dan Chromium tercatat di [progres](PROGRESS.md). Tahap berikutnya adalah peninjauan PR dan pengujian Release pada iPhone, termasuk migrasi v4 ke v5, proses terputus dan buka ulang dalam mode pesawat. Fase 4 tetap menjadi pekerjaan terpisah.

### Posisi setelah Fase 4D

Implementasi PIN dan Face ID, kunci sesi, cadangan terenkripsi, pemulihan atomik serta laporan CSV/PDF tersedia di `feat/security-backup`. Sebelum rilis, selesaikan pemeriksaan perangkat fisik dan ulangi pemeriksaan metadata Expo ketika layanannya dapat diakses. [Matriks pengujian iPhone](BUILD_IOS.md)

### Posisi setelah audit Fase 5D

Parser Indonesia, konfirmasi draf, jawaban keuangan baca-saja dan tujuh simulasi tersedia pada cabang `feat/local-ai`. Audit mencakup pergantian sesi pada tautan langsung, validasi keluaran model tiruan, komit atomik serta kesesuaian angka aktual dan proyeksi. Sebelum rilis iOS, lengkapi pengujian Foundation Models, dukungan id-ID, mode pesawat, privasi aplikasi dan pengukuran perangkat fisik. [Matriks perangkat](BUILD_IOS.md) · [Benchmark Linux](LOCAL_ASSISTANT.md)
