# V1 · Fondasi Violet Fintech V2.0

Buka `/showcase/violet-foundation` dari indeks showcase. Komponen dan token berada di `src/showcase/violet/`. Rute memakai pilihan tema showcase dan aksi sintetis dalam memori. Tombol **Uji kontras** mengaktifkan kandidat sementara. Tampilan awal memakai palet Page 2. [Spesifikasi yang disetujui](design-specifications.md)

## Geometri dan adaptasi

- Pada viewport 390 × 844, bidang dock mulai di (0,742) dan berukuran 390 × 102. Tombol tengah 74 × 74 mulai di (158,707). Bahu, titik kontrol dan dasar cekungan mengikuti handoff. Pada lebar lain, posisi tombol dan lebar cekungan tetap relatif terhadap pusat. Sisi luar menyesuaikan lebar.
- Kartu organik menggunakan kontur terukur 338 × 157,03 pada 390 px. Kolom ringkasan berukuran 161 × 88 dengan gap 16. Kartu aksi memiliki basis 130 dan gap 16. Deret aksi bergulir horizontal. Tinggi kartu dapat bertambah untuk teks.
- Showcase menyisakan ruang ilustrasi sesuai bounding box handoff. Placeholder berlabel memakai ukuran sekitar 129,3 × 189,79 untuk koin pada 390 px, serta slot terukur untuk tiga aksi. Pada layar sempit, ruang koin dapat menyusut. Nominal panjang dan teks besar menumpuk konten untuk memberi ruang. Ilustrasi dan SVG sumber memerlukan izin distribusi sebelum dipakai.
- Area gulir berhenti di atas dock, termasuk tombol tengah. Inset native memakai provider perangkat, sedangkan web membaca `env(safe-area-inset-*)`. Bilah status dan indikator gestur disediakan sistem.
- Ikon kontrol menggunakan `HomeIcon` yang sudah ada. Judul showcase, kontrol perbandingan, status aksi, dan sampel kontras membantu meninjau komponen. Penempatan panel contoh mengikuti kebutuhan pengujian fondasi. [Geometri sumber](geometry.md)

Lato Regular 400, Bold 700 dan Black 900 versi 2.015 telah disertakan sebagai TTF dengan OFL 1.1. `expo-font` memuat aset lokal yang diikutkan dalam ekspor. Buka ekspor dari penyimpanan/host yang menyediakan seluruh aset. Nominal memakai formatter Rupiah aplikasi dan fitur OpenType tabular. [Lisensi Lato](asset-inventory.md#lato)

## Kandidat kontras untuk persetujuan

| Elemen | Sumber | Kandidat | Rasio sumber → kandidat |
| --- | --- | --- | --- |
| Sapaan pada kanvas putih | `#D974BB` | `#A03E82` | 2,93 → 5,99 |
| Teks pada aksi Pemasukan di kedua tema | `#FFFFFF` | `#171532` | 2,93 → 6,02 |
| Label metrik terang | `#77768C` | `#69687E` | 4,13 → 5,06 |
| Teks contoh pencarian terang | `#747384` | `#69687E` | 4,34 → 5,06 |
| Seri keluar pada kanvas terang | `#D975BB` | `#BA519D` | 2,91 → 4,42 |
| Label saldo terang pada stop hero `#362477` | `#D974BB` | `#E5A0D5` | 4,28 → 6,16 |

Kandidat tetap bersifat opt-in di showcase. Persetujuan pengguna diperlukan sebelum menjadikannya palet baku. Audit memakai kriteria Lazyweb lokal dan luminansi sRGB. Kinerja VoiceOver, Dynamic Type, serta safe area perangkat belum diverifikasi di iPhone. [Kriteria penerimaan](visual-acceptance.md)

## Bukti web

| Tema | Viewport |
| --- | --- |
| Terang | [390 × 844](../../media/violet-v1/violet-light.png) |
| Gelap | [390 × 844](../../media/violet-v1/violet-dark.png) |

Uji browser memeriksa 320, 390 dan 430 × 844 di kedua tema, serta mode stres untuk nominal panjang dan teks 150%. Bukti kontras, keyboard, tabular, inset simulasi, kontrol serta geometri berasal dari ekspor web. [Uji Chromium](../../../tests/browser/violet_foundation.py)
