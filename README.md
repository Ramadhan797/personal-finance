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

## Dokumentasi

- [Tujuan dan kriteria produk](docs/PRD.md)
- [Arsitektur](docs/ARCHITECTURE.md) dan [skema SQLite](docs/DATABASE_SCHEMA.md)
- [Analisis file Figma](docs/FIGMA_ANALYSIS.md), [pemetaan layar](docs/SCREEN_MAPPING.md), dan [sistem desain](docs/DESIGN_SYSTEM.md)
- [Peta jalan](docs/ROADMAP.md), [status pemeriksaan](docs/PROGRESS.md), dan [build iOS](docs/BUILD_IOS.md)
- [Aturan proyek](AGENTS.md) dan [catatan perubahan](CHANGELOG.md)
