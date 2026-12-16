# R3.3 · Polesan visual

Varian B diterapkan pada Beranda dan Statistik showcase. Kartu arus kas dipadatkan dengan ikon semantik di samping label. Carousel mempertahankan kartu 201 × 256 dan menampilkan petunjuk geser. Aksi berukuran 29 pt memakai sage, peach, lavender dan biru dengan pasangan warna adaptif gelap. Tab memakai ikon 24 pt, Fill untuk tab aktif, dan FAB 74 pt memakai plus Regular Phosphor.

Tangkapan web publik dan halaman penuh berlebar 390 berada di `docs/media/starpay-r33/`. Overlay review privat mempertahankan path, clipping dan transform dari handoff Starpay, serta Kalender 3D pada Jadwal. Publik memakai permukaan polos dan ikon Phosphor Kalender.

Plus Jakarta Sans bersumber dari Google Fonts pada commit `99c71a05dd6b9e1224bd42d3ecef52ad91f72f65`. SHA-256 font variabel sumber adalah `89b3fb38aa0d275d7a731d0d817a4f1622b316b4d7fbdedcf02ee9099ff68bc8`. Font dibundel sebagai instans statis 400, 700 dan 800 dari sumbu resmi menggunakan fontTools. [Sumber font](https://github.com/google/fonts/tree/99c71a05dd6b9e1224bd42d3ecef52ad91f72f65/ofl/plusjakartasans) · [OFL](../../../src/showcase/starpay/fonts/PlusJakartaSans-OFL.txt)

SVG Phosphor berasal dari paket resmi `@phosphor-icons/core@2.1.1`. SHA-256 tarball sumber adalah `313332be6190b724da24107addd781799b48bf76b13963f24501112ffe1baadd`. [Paket](https://registry.npmjs.org/@phosphor-icons/core/2.1.1) · [MIT](../../../src/showcase/starpay/Phosphor-LICENSE.txt)

Chromium memeriksa kedua tema pada lebar 320, 375, 390 dan 430. Pengujian mencakup geser dan nominal kartu, teks besar, ukuran ikon dan FAB, safe area, filter serta grafik interaktif. TypeScript dan ESLint memeriksa kode showcase dan integrasi komponen bersama.
