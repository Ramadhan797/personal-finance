# Keuangan Pribadi

Buku keuangan lokal berbahasa Indonesia untuk iPhone, dengan pratinjau browser. Buat dompet pertama, catat pemasukan, pengeluaran, transfer atau koreksi, lalu periksa saldo dan riwayat. Kategori, subkategori dan dompet dapat disesuaikan, diarsipkan dan dipulihkan.

![Beranda dari pengujian browser dengan data sintetis](docs/media/fase-2/beranda.png)

## Menjalankan pratinjau

Gunakan Node 24 LTS (minimal 24.3) dan npm. Dari akar repositori jalankan:

```sh
npm ci
npm run web
```

Pada browser, **Mode lokal** menyimpan buku di IndexedDB untuk origin ini. Gunakan data sintetis saat mencoba pratinjau cloud. Tekan **+** untuk mencatat transaksi, **Dompet** untuk mengelola dompet, atau **Profil → Kelola kategori** untuk mengelola kategori. Muat ulang untuk memeriksa persistensi.

Pada iPhone, build pengembangan dan rilis memakai SQLite. Mode demo opsional pada build pengembangan dapat dijalankan dengan `EXPO_PUBLIC_MODE_DEMO=1 npm run web`; data contoh hanya disimpan di memori. Petunjuk kompilasi dan verifikasi perangkat tersedia di [Build iOS](docs/BUILD_IOS.md).

## Mencoba jadwal keuangan

Dari Beranda pilih **Transaksi berulang** untuk membuat jadwal dengan dompet dan kategori sendiri. Mode awal meminta konfirmasi. Mengaktifkan **Catat otomatis** mengizinkan aplikasi mencatat transaksi lokal yang sudah jatuh tempo ketika buku aktif. Untuk melihat tagihan sebelum dicatat, buka **Kalender keuangan** atau **Tagihan mendatang**. Cicilan tertaut memperbarui utang/piutang dan dompet dalam satu operasi. Halaman **Langganan saya** menampilkan tagihan berikutnya dan estimasi biaya bulanan serta tahunan.

[Lihat kalender dengan contoh sintetis](docs/media/fase-3d/kalender-390.png)

## PIN aplikasi

Buka **Profil → Keamanan PIN**, masukkan enam digit dan ulangi untuk mengaktifkan PIN. Pada pembukaan aplikasi berikutnya, masukkan PIN untuk melanjutkan ke halaman tujuan. Perubahan dan penonaktifan selalu meminta PIN saat ini. Simpan PIN di pengelola kata sandi pribadi. Jika terlupa, Fase 4A.1 tidak menyediakan pemulihan akses ke buku yang terkunci. Menghapus aplikasi berisiko menghilangkan buku lokal.

Pada iPhone, gunakan build aplikasi yang menyertakan modul native PIN. Pratinjau browser memakai adapter uji dengan data dan PIN contoh. [Detail penyimpanan dan verifikasi perangkat](docs/BUILD_IOS.md)

## Membuat cadangan terenkripsi

Buka **Profil → Cadangan terenkripsi**. Masukkan frasa sandi baru, konfirmasikan, lalu masukkan PIN saat ini jika perlindungan aplikasi aktif. Simpan frasa di pengelola kata sandi. Pada iPhone pilih **Simpan ke File** dari lembar berbagi. Pada browser, simpan unduhan `.kpc`. Pilihan tujuan menentukan siapa yang dapat mengakses salinan terenkripsi tersebut. [Spesifikasi berkas dan batas penggunaan](docs/BACKUP.md)

## Pemeriksaan

```sh
npm run typecheck
npm run lint
npm test
npx expo-doctor
npm run export:web
```

Pada cloud dengan proksi HTTP, jalankan `NODE_USE_ENV_PROXY=1 npx expo-doctor` agar pemeriksaan daring dapat menjangkau server Expo.

Uji UI produksi memakai Chromium dan Playwright Python dari lingkungan pengujian. Sajikan folder dist pada port 3000 dengan fallback rute aplikasi ke index.html, lalu jalankan `python tests/browser/core_finance.py --chromium /usr/bin/chromium`. Opsi `--screenshots docs/media/fase-2` merekam lima layar. Pengujian menggunakan konteks browser baru dan tidak menyentuh buku pengguna.

Untuk menguji jadwal dan dua tab pada ekspor produksi yang sama, jalankan `python tests/browser/recurring.py`. Untuk mengukur buku SQLite sintetis berisi 10.000 transaksi dan 100 jadwal, jalankan `node scripts/measure-recurring.mjs`.

## Dokumentasi

- [Tujuan dan kriteria produk](docs/PRD.md)
- [Arsitektur](docs/ARCHITECTURE.md) dan [skema SQLite](docs/DATABASE_SCHEMA.md)
- [Analisis file Figma](docs/FIGMA_ANALYSIS.md), [pemetaan layar](docs/SCREEN_MAPPING.md), dan [sistem desain](docs/DESIGN_SYSTEM.md)
- [Peta jalan](docs/ROADMAP.md), [status pemeriksaan](docs/PROGRESS.md), dan [build iOS](docs/BUILD_IOS.md)
- [Aturan proyek](AGENTS.md) dan [catatan perubahan](CHANGELOG.md)
