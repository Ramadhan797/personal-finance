# Arsitektur

Beranda mengambil data melalui useHome. Pada iOS rilis, readEntries membuka SQLite, menjalankan migrasi lalu membaca entri dengan nama kategori dan dompet. summarize menjumlahkan rupiah dan mengelompokkan pengeluaran per ID kategori. UI menerima hasil siap tampil. Font dibundel agar dapat dipakai saat offline.

| Lokasi | Tanggung jawab |
| --- | --- |
| src/app | Titik masuk Expo Router, pemuatan font dan rute Beranda |
| src/components, src/design | Baris transaksi, cincin, ikon, lembar modal, dan token tampilan |
| src/localization, src/utils | Teks UI, waktu Jakarta, format serta parsing rupiah |
| src/database/migrations, src/database | Skema SQL dan pengendali user_version |
| src/repositories | Implementasi pembacaan native dan fallback web |
| src/domain, src/types | Ringkasan deterministik dan tipe catatan |
| src/hooks, src/state | Siklus pemuatan, coba lagi, status siap atau gagal, simulasi dalam memori |
| src/dev | Fixture sintetis untuk bundel pengembangan |
| src/services/ai | Kontrak penyedia inferensi pada perangkat |
| tests | Uji logika dengan node:test, uji migrasi menggunakan SQLite dalam memori |

Versi awal membaca satu snapshot buku transaksi agar ringkasan dan sepuluh transaksi terkini konsisten. Saat riwayat tumbuh, pindahkan agregasi ke SQL dan baca daftar secara bertahap dalam satu snapshot. Mutasi buku transaksi kelak masuk melalui repositori dan transaksi SQLite, dengan penyegaran setelah commit.

SecureStore dan Local Authentication sudah dikonfigurasi untuk fase keamanan. Penguncian aplikasi, enkripsi basis data, dan implementasi model AI belum tersedia. Asisten kelak menghasilkan usulan yang diperiksa pengguna. Semua perhitungan resmi tetap berada di domain keuangan.
