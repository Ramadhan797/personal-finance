# Urutan implementasi setelah P2.2

P2.2 berhenti pada handoff, audit dan salinan aset untuk evaluasi. Produksi tetap pada baseline visual saat ini. Setelah persetujuan, urutan berikut memisahkan perubahan visual dari kemampuan aplikasi.

1. **Putuskan paket visual.** Pilih varian Finny atau slot kosong, tanggapi kandidat kontras, tentukan fallback slot wallet/transfer 3D, dan putuskan apakah dock tampil pada layar turunan. Validasi ketersediaan aset 3dicons dari sumber resmi sebelum bundling. Jika aset utama tetap kosong, pertahankan ukuran dan persetujuan eksplisit untuk menampilkan komposisi tanpa ilustrasi.
2. **Siapkan fondasi di area terisolasi.** Reuse Lato lokal, lapisan aksesibilitas, inset, bentuk organik, dan fondasi dock Violet. Tambahkan token P2.1 dan bentuk spesifik tanpa mengubah tema showcase lama. Uji kedua tema, ukuran teks, layout, dan lisensi.
3. **Implementasikan Beranda dan Statistik dari data yang sudah ada.** Pertahankan kontrak rute, angka, keamanan, theme switch, perilaku kembali dan filter. Uji semantik periode dan grafik serta validasi native sebelum menghubungkan navigasi baru ke produksi.
4. **Migrasikan transaksi dan pengelolaan.** Dompet, Riwayat, Tambah dan Transfer terlebih dahulu. Lanjutkan Tabungan, Anggaran dan Kewajiban. Audit screen editor/detail dan state error/empty sebelum mengganti layar induk.
5. **Migrasikan pengaturan dan akses.** Profil, onboarding, PIN dan Face ID. Gunakan state keamanan aktual dan UI sistem yang tersedia. Rencana Keuangan dapat memakai komposisi lintas rute setelah tujuan navigasi disepakati.
6. **Aktifkan presentasi Asisten yang sudah berjalan.** Pertahankan data historis, status model lokal dan konfirmasi pengguna. Susun keputusan produk terpisah untuk gamifikasi, misi, capaian, forecasting, dan notifikasi proaktif.

Sebelum rilis, jalankan typecheck, ESLint, tes regresi, ekspor dan pengujian perangkat bersama [kriteria visual](VISUAL_ACCEPTANCE.md). Artefak visual produksi menggunakan aset terverifikasi yang disetujui per peran dan mengemas notice. Lihat [Peta rute](SCREEN_ROUTE_MAP.md) dan [daftar lisensi](ASSET_LICENSES.md).
