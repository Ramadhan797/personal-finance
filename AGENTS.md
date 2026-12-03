# Aturan pengembangan

Berlaku untuk seluruh repositori dan setiap fase pengembangan.

- Bangun untuk iPhone dengan Expo, React Native, Expo Router dan TypeScript strict. Gunakan npm dan satu package-lock.json. Pasang modul native melalui npx expo install.
- Seluruh fungsi inti harus bekerja setelah instalasi tanpa jaringan, hosting, akun cloud, atau backend wajib. SQLite pada perangkat adalah sumber data keuangan.
- Jaga privasi. Hindari telemetri transaksi, log nominal atau catatan, kunci API tertanam, dan pengiriman data ke model eksternal. Simpan rahasia kecil di SecureStore.
- Gunakan file Expensify sebagai acuan. Catat asal token dan bedakan adaptasi produk dari temuan Figma. Pastikan izin distribusi sebelum memasukkan aset pihak ketiga.
- Gunakan Bahasa Indonesia, locale id-ID, zona waktu default Asia/Jakarta dan rupiah bulat. Format dan validasi masukan melalui utilitas terpusat.
- Simpan kategori dan dompet sebagai data dinamis dengan ID stabil. Arsipkan entitas yang sudah memiliki riwayat. Jaga hubungan induk-anak dan cegah siklus saat menulis subkategori.
- Hitung saldo, pengeluaran, pemasukan, transfer dan statistik secara deterministik dari buku transaksi. Periksa batas integer aman. Transfer antar-dompet harus atomik dan tidak dihitung sebagai pendapatan.
- Pisahkan penyedia AI lokal dari logika keuangan. Perlakukan keluarannya sebagai usulan yang perlu diperiksa pengguna sebelum disimpan.
- Pisahkan data contoh dari kode rilis dan basis data pengguna. Jangan melakukan seed transaksi produksi.
- Tambahkan fitur secara bertahap sesuai fase. Gunakan komponen dan repositori yang ada. Lakukan migrasi berversi secara transaksional dan pertahankan data pengguna, termasuk saat percobaan gagal atau aplikasi lama membuka skema lebih baru.
- Perbarui dokumentasi dan changelog ketika perilaku berubah. Jalankan typecheck, lint, tes, Expo Doctor, dan ekspor web. Tambahkan uji regresi untuk perhitungan, migrasi, serta perubahan yang dapat memengaruhi data. Validasi native di iPhone sebelum menyatakan siap rilis.
