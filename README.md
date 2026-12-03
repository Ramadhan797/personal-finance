# Keuangan Pribadi

Aplikasi iPhone berbahasa Indonesia untuk mencatat keuangan secara lokal. Fase 1 menyediakan fondasi Expo dan pratinjau Beranda berdasarkan file Expensify. Saldo, komposisi pengeluaran, dan daftar transaksi dihitung dari catatan yang sama.

![Beranda dengan data demonstrasi](docs/media/home-demo.png)

## Menjalankan pratinjau

Gunakan Node 24 LTS (minimal 24.3) dan npm. Dari akar repositori jalankan:

```sh
npm ci
npm run web
```

Pada Mac dengan simulator yang sudah dikonfigurasi, gunakan `npm run ios` untuk membuka sesi pengembangan. Mode pengembangan menampilkan **Data demo**. Ketuk transaksi untuk melihat rinciannya, buka Statistik untuk melihat total per kategori, atau ketuk **+** untuk mencoba input. Muat ulang untuk mengatur ulang simulasi. Build rilis iOS membaca SQLite dan dimulai kosong pada instalasi baru. Web produksi menyediakan tampilan kosong untuk pemeriksaan UI.

## Pemeriksaan

```sh
npm run typecheck
npm run lint
npm test
npx expo-doctor
npm run export:web
```

Pada cloud dengan proksi HTTP, jalankan `NODE_USE_ENV_PROXY=1 npx expo-doctor` agar pemeriksaan daring dapat menjangkau server Expo.

## Dokumentasi

- [Tujuan dan kriteria produk](docs/PRD.md)
- [Arsitektur](docs/ARCHITECTURE.md) dan [skema SQLite](docs/DATABASE_SCHEMA.md)
- [Analisis file Figma](docs/FIGMA_ANALYSIS.md), [pemetaan layar](docs/SCREEN_MAPPING.md), dan [sistem desain](docs/DESIGN_SYSTEM.md)
- [Peta jalan](docs/ROADMAP.md), [status pemeriksaan](docs/PROGRESS.md), dan [build iOS](docs/BUILD_IOS.md)
- [Aturan proyek](AGENTS.md) dan [catatan perubahan](CHANGELOG.md)
