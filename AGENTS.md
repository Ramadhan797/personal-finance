# Aturan pengembangan

Berlaku untuk seluruh repositori dan setiap fase pengembangan.

- Bangun untuk iPhone dengan Expo, React Native, Expo Router dan TypeScript strict. Gunakan npm dan satu package-lock.json. Pasang modul native melalui npx expo install.
- Seluruh fungsi inti harus bekerja setelah instalasi tanpa jaringan, hosting, akun cloud, atau backend wajib. SQLite pada perangkat adalah sumber data keuangan.
- Jaga privasi. Hindari telemetri transaksi, log nominal atau catatan, kunci API tertanam, dan pengiriman data ke model eksternal. Simpan rahasia kecil di SecureStore.
- Ikuti arah Apple Native Premium Fintech yang disetujui. Gunakan Beranda Apple Glass 3.2 sebagai acuan visual, token di `src/design/theme.ts`, tema Sistem/Terang/Gelap, tipografi sistem iOS, dan Liquid Glass dengan fallback yang aksesibel. Catat asal token dan pastikan izin distribusi sebelum memasukkan aset pihak ketiga.
- Gunakan Bahasa Indonesia, locale id-ID, zona waktu default Asia/Jakarta dan rupiah bulat. Format dan validasi masukan melalui utilitas terpusat.
- Simpan kategori dan dompet sebagai data dinamis dengan ID stabil. Arsipkan entitas yang sudah memiliki riwayat. Jaga hubungan induk-anak dan cegah siklus saat menulis subkategori.
- Hitung saldo, pengeluaran, pemasukan, transfer dan statistik secara deterministik dari buku transaksi. Periksa batas integer aman. Transfer antar-dompet harus atomik dan tidak dihitung sebagai pendapatan.
- Pisahkan penyedia AI lokal dari logika keuangan. Perlakukan keluarannya sebagai usulan yang perlu diperiksa pengguna sebelum disimpan.
- Pisahkan data contoh dari kode rilis dan basis data pengguna. Jangan melakukan seed transaksi produksi.
- Tambahkan fitur secara bertahap sesuai fase. Gunakan komponen dan repositori yang ada. Lakukan migrasi berversi secara transaksional dan pertahankan data pengguna, termasuk saat percobaan gagal atau aplikasi lama membuka skema lebih baru.
- Perbarui dokumentasi dan changelog ketika perilaku berubah. Jalankan typecheck, lint, tes, Expo Doctor, dan ekspor web. Tambahkan uji regresi untuk perhitungan, migrasi, serta perubahan yang dapat memengaruhi data. Validasi native di iPhone sebelum menyatakan siap rilis.

## Checkpoint dan pemulihan

- Batasi pekerjaan pada tugas aktif. Bagi perubahan menjadi bagian kecil yang dapat diuji sendiri. Buat commit setelah setiap fitur atau perbaikan bermakna terverifikasi, lalu segera push ke cabang pengembangan bila diizinkan. Pastikan SHA checkpoint tersedia di GitHub agar pekerjaan dapat dipulihkan sebelum fase selesai.
- Pada setiap tonggak utama, perbarui `docs/PROGRESS.md` dengan pekerjaan yang selesai dan tersisa, hasil pemeriksaan, bug atau hambatan yang diketahui, keputusan teknis, nama cabang, serta SHA commit implementasi yang dirujuk.
- Saat melanjutkan pekerjaan yang terputus, periksa status Git, cabang, commit terakhir, perubahan staged dan unstaged, berkas baru, serta catatan progres yang relevan. Pertahankan pekerjaan lokal yang belum tersimpan. Hindari perintah Git destruktif dan inisialisasi ulang proyek yang sudah ada.
- Gunakan dokumentasi, implementasi, dan hasil verifikasi yang masih berlaku. Batasi pemindaian repositori dan pemanggilan alat sesuai kebutuhan tugas. Ulangi analisis Figma, instalasi dependensi atau pemeriksaan mahal hanya ketika masukan berubah atau hasil sebelumnya belum memadai.
- Jika terhambat, simpan bagian yang sudah selesai dan catat kondisi terakhir sebelum mencoba pendekatan lain yang besar. Bila push terhalang, pertahankan commit lokal dan catat SHA serta penyebabnya.
- Periksa diff yang akan di-commit. Kecualikan rahasia, catatan keuangan pribadi, dan aset pihak ketiga yang belum mendapat izin distribusi.

## Skill resmi Expo

- Untuk tugas Expo atau React Native di proyek ini, baca `.agents/skills/expo-overview/SKILL.md` sebagai peta rujukan, lalu pilih skill yang relevan dengan tugas.
- Gunakan `expo-design-system` dan `expo-native-ui` untuk desain UI, token tema, komponen dan aksesibilitas. Untuk Liquid Glass, baca `expo-native-ui/references/visual-effects.md` dan cocokkan dukungan API dengan Expo SDK proyek. Gunakan `expo-ui` untuk menilai komponen native dan `expo-animation` untuk interaksi yang mengikuti Reduce Motion.
- Gunakan `expo-router` untuk rute dan navigasi. Untuk debugging, pilih `expo-dev-client` untuk lingkungan development, `expo-module` untuk modul native, atau `eas-simulator` jika pengujian cloud masuk dalam lingkup yang diotorisasi.
- Perlakukan instruksi skill sebagai panduan. Ikuti batas tugas pengguna dan aturan proyek di atas. Periksa kompatibilitas SDK sebelum mengadopsi contoh dan baca skrip sebelum menjalankannya. Instalasi paket, perubahan konfigurasi, layanan cloud, build, publikasi, dan pengiriman umpan balik eksternal mengikuti otorisasi tugas yang berlaku.
