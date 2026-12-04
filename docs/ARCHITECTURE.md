# Arsitektur buku keuangan

Expo Router menampilkan formulir dompet pertama ketika pengaturan onboarding belum selesai. LedgerProvider membuka buku lokal, memberikan snapshot dan ringkasan ke layar, lalu mengganti snapshot setelah penyimpanan berhasil. Layar transaksi memilih kategori dan dompet dari buku yang sama.

| Lapisan | Tanggung jawab |
| --- | --- |
| `src/app`, `src/screens` | Navigasi Beranda, formulir, rincian, pengelolaan dan riwayat dengan filter |
| `src/components`, `src/design` | Komponen Home dari fase pertama, formulir, pilihan ikon/warna, lembar pilihan dan token desain |
| `src/domain` | Perintah pembuatan, edit, arsip, pemulihan dan pengurutan. Aturan saldo dan kategori dipakai kedua adapter |
| `src/database`, `src/repositories/sqlBook.ts` | Migrasi, baca snapshot dan simpan baris yang berubah dalam transaksi SQL |
| `src/repositories/ledger.native.ts` | Koneksi privat expo-sqlite ke keuangan.db. Antrean akses dan BEGIN IMMEDIATE melindungi operasi tulis |
| `src/repositories/ledger.ts` | Adapter IndexedDB pada browser. Baca, periksa revisi dan tulis snapshot dalam satu transaksi readwrite |
| `src/state`, `src/hooks` | Pemuatan, penanganan kegagalan, percobaan ulang dan distribusi state setelah commit |
| `src/types`, `src/localization`, `src/utils` | Kontrak data, salinan antarmuka, format id-ID, input rupiah, dan batas waktu Jakarta |
| `src/dev`, `src/services/ai` | Fixture demonstrasi terisolasi dan kontrak penyedia AI untuk fase selanjutnya |

**Mode lokal** merupakan mode awal pada build pengembangan maupun rilis. Di iPhone, Metro memilih adapter native. IndexedDB dipilih untuk pratinjau karena tersedia di browser dan tidak memerlukan SQLite WASM, OPFS atau header isolasi lintas origin. Penyimpanan mengikuti profil browser dan origin pratinjau. Tidak ada sinkronisasi antara browser dan iPhone.

**Mode demo** hanya aktif apabila build pengembangan menggunakan EXPO_PUBLIC_MODE_DEMO=1. Mode ini membentuk data contoh dalam memori. Membuka mode lokal kembali akan membaca buku persisten yang terpisah.

Setiap formulir memakai ID stabil dan menahan aksi selama penyimpanan. Revisi buku menangkap penulisan dari snapshot lama. Untuk edit, versi baris saat formulir dibuka juga diverifikasi agar percobaan ulang dari tab lama tidak menimpa edit yang lebih baru. Validasi dan penghitungan saldo berlangsung sebelum commit. Jika validasi, SQL atau transaksi IndexedDB gagal, seluruh mutasi dibatalkan.

Ringkasan dihitung dari satu snapshot. Implementasi ini membaca riwayat penuh untuk buku pribadi. Ukur biaya pemuatan sebelum optimasi daftar panjang atau agregasi SQL. Modul keamanan dan kontrak AI dari fase pertama tetap disiapkan untuk pengerjaan terpisah.
