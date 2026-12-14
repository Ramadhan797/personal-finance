# Verifikasi autentikasi Expo melalui GitHub Actions

Workflow `.github/workflows/expo-auth-check.yml` berjalan secara manual pada runner GitHub `ubuntu-24.04`. Workflow dijalankan dari `main` dan mengambil checkout terpisah pada SHA `57c8dfd90c2d22345a51678827378a9837b75493` dari `feat/ui-redesign`. Izin job hanya `contents: read`. Node.js 24.22.3 dan EAS CLI 28.3.1 dipasang sebelum secret Expo diberikan ke langkah verifikasi.

## Setelah pemilik menyetujui draf

1. Di GitHub, buka repositori **Ramadhan797/personal-finance**, masuk ke tab **Code**, lalu pilih cabang **main**. Pilih **Add file → Create new file**. Masukkan `.github/workflows/expo-auth-check.yml` sebagai nama berkas dan tempel isi YAML yang sudah ditinjau.
2. Klik **Commit changes…**, pilih **Create a new branch for this commit and start a pull request**, beri nama cabang `chore/expo-auth-check`, lalu ajukan pull request dengan **base** `main`. Di **Files changed**, pastikan PR hanya berisi workflow tersebut, lalu gabungkan PR itu setelah disetujui. Cabang `feat/ui-redesign` tetap terpisah. GitHub mensyaratkan berkas workflow ada di cabang default agar `workflow_dispatch` tersedia.
3. Buka **Settings → Secrets and variables → Actions → Repository secrets**. Pastikan secret **EXPO_TOKEN** tersedia. Jika perlu menambahkannya, klik **New repository secret**, isi nama **EXPO_TOKEN**, masukkan token Expo langsung di kolom **Secret**, lalu klik **Add secret**. Gunakan token dari akun yang memiliki akses ke `ramsuys-team`.
4. Buka **Actions → Verifikasi autentikasi Expo → Run workflow**. Pada pemilih cabang, pilih **main**, lalu klik **Run workflow** pada formulir. Checkout showcase tetap memakai SHA checkpoint yang tertulis di YAML.
5. Buka run yang baru muncul, pilih job **verify**, lalu buka langkah **Verifikasi akses dan tautan proyek** untuk melihat hasil.

## Membaca hasil

- Autentikasi berhasil jika EAS mengembalikan status `signed-in`. Akses organisasi terverifikasi jika `ramsuys-team` tercantum dalam daftar akun dari EAS.
- Checkpoint saat ini memiliki slug `personal-finance-showcase` tanpa `extra.eas.projectId`. Jika autentikasi dan akses organisasi lolos, hasil yang diharapkan adalah **Showcase belum tertaut di app.json. Pemeriksaan simulator dilewati.** Hasil itu menjelaskan tautan lokal pada checkpoint. Keberadaan proyek dengan slug yang sama di dashboard Expo tetap dapat diperiksa oleh pemilik di organisasi `ramsuys-team`.
- Jika checkpoint yang ditinjau kelak memuat ID proyek, workflow memeriksa bahwa EAS mengenalinya sebagai `@ramsuys-team/personal-finance-showcase` sebelum membaca ketersediaan simulator. Nilai `available: false` adalah hasil pemeriksaan ketersediaan yang sah. Workflow hanya meminta status, sehingga pemeriksaan tidak memulai build atau sesi simulator.
