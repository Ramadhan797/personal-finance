# Sistem desain Apple Glass 3.2

`src/design/theme.ts` menjadi sumber token warna, tipografi, spasi, radius, dan elevasi. Kanvas Apple White memakai `#F5F5F7` dan Midnight Dark memakai `#09090B`. Preferensi Sistem, Terang, dan Gelap tetap mengendalikan token, status bar, dan navigasi. Pemasukan dan pengeluaran dibedakan dengan label serta warna semantik. Tampilan Expensify awal tetap didokumentasikan di [analisis Figma](FIGMA_ANALYSIS.md).

- Gunakan permukaan utama Glass untuk saldo dan kontrol. Kelompokkan transaksi, dompet, anggaran, perencanaan, dan agenda dengan pemisah tipis. Gunakan baris berlabel dan chevron untuk tautan, serta teks langsung untuk status dan nilai kosong.
- Gunakan `HomeIcon` untuk simbol semantik pada Beranda, Statistik, dan dock. Komponen memakai SF Symbols pada iOS dan SVG pada web. Ikon kategori kustom tetap mempunyai fallback.
- Dock memakai komponen dan ukuran yang sama pada keempat tujuan utama. Target navigasi dan tombol aksi minimal 44 poin. Tempatkan dock di luar area gulir dan hitung safe area dari inset perangkat.
- Kontrol dan baris Beranda memakai komponen React Native yang sudah ada agar gaya, aksesibilitas web, dan navigasi tetap konsisten. `@expo/ui` tetap tersedia untuk pemilih atau lembar yang memerlukan perilaku sistem.

## Material dan tipografi

`GlassSurface` menggunakan Liquid Glass ketika kedua pemeriksaan API iOS lulus dan preferensi aksesibilitas mengizinkan. Perangkat lain menggunakan warna solid dari token tema. Web memakai translucensi, garis tepi, dan CSS `backdrop-filter` ketika didukung. Kurangi Transparansi, forced colors, atau browser tanpa dukungan blur beralih ke permukaan solid. Perilaku native masih perlu diuji dengan VoiceOver, Dynamic Type, dan preferensi aksesibilitas pada iPhone.

iOS memakai tipografi sistem. Web meminta Arial, Liberation Sans, lalu sans-serif. Inter tersedia di bawah SIL Open Font License 1.1 dan dapat dibundel lokal setelah persetujuan. Bundel saat ini tidak menyertakan Inter atau font Apple. Chrome pada Linux memilih Liberation Sans untuk nominal saldo. Pemilihan font Windows belum diuji. [Lisensi resmi Inter](https://github.com/rsms/inter/blob/master/LICENSE.txt)
