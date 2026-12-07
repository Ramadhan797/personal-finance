# Cadangan buku lokal

Format v1 memakai berkas JSON UTF-8 dengan ekstensi `.kpc`. Objek luar memuat dua string.

| Bidang | Isi |
| --- | --- |
| `header` | Teks JSON persis yang dipakai sebagai data tambahan terautentikasi (AAD), dalam UTF-8. Bidangnya adalah `format`, `version`, `schema`, `createdAt`, `encryption`, `kdf`, `iterations`, `salt` dan `nonce` |
| `ciphertext` | Base64 standar untuk gabungan ciphertext dan tag GCM 16 byte, dalam urutan tersebut |

Identitas format adalah `personal-finance`, versi 1, skema buku SQLite 5 dan IndexedDB 4. Waktu pembuatan ISO 8601 dan parameter kriptografi dapat dibaca dari header. PBKDF2-HMAC-SHA-256 memakai 600.000 iterasi dan menghasilkan kunci 32 byte. Masukan sandi berupa UTF-8 persis seperti yang dikonfirmasi pengguna, termasuk spasi dan kapitalisasi. Salt 16 byte dan nonce GCM 12 byte diambil kembali dari generator acak sistem untuk setiap ekspor dan ditulis sebagai heksadesimal. AES-256-GCM melindungi JSON buku beserta integritas header. Implementasi pembaca perlu memakai byte asli string header sebagai AAD dan memeriksa tag sebelum menggunakan isi buku. Tes membuka berkas secara independen dengan Node/OpenSSL dan Python.

Buku memuat status onboarding, revisi, serta 13 koleksi keuangan dengan semua ID, relasi, arsip dan riwayat. SQLite membaca seluruh tabel dalam satu transaksi. IndexedDB membaca satu snapshot dalam transaksi repositori. Daftar kolom buku membatasi bidang yang disalin. Kredensial PIN, Face ID, preferensi keamanan dan otorisasi sesi tersimpan terpisah.

Frasa harus berisi 16–256 karakter, setidaknya tujuh karakter berbeda dan empat kata berbeda atau tiga kelompok karakter. Pilih kata acak atau gunakan pengelola kata sandi. PIN aplikasi diperiksa kembali saat perlindungan aktif dan pembatasan percobaannya tetap berlaku. Frasa sandi cadangan yang hilang tidak dapat dipulihkan.

JSON buku dan material enkripsi diproses dalam memori. Pada iOS, lembar berbagi menerima berkas sementara terenkripsi dengan proteksi berkas lengkap. Aplikasi mencoba membersihkan direktori khususnya setelah operasi selesai, dibatalkan, gagal, atau saat memulai proses berikutnya. Pada browser, unduhan memakai Blob terenkripsi dengan URL sementara. Aplikasi membatalkan penyerahan jika layar ditinggalkan atau aplikasi terkunci. Salinan yang sudah diterima File, browser, atau tujuan berbagi dikelola oleh tujuan tersebut. Pembatalan saat derivasi berlangsung membuang hasil ketika operasi kriptografi selesai.

## Memulihkan buku

Pilih **Pulihkan cadangan** dari Profil atau layar dompet pertama. Pilih berkas `.kpc` hingga 16 MiB melalui File di iPhone atau pemilih berkas browser. Masukkan frasa sandinya. Setelah autentikasi berkas dan pemeriksaan struktur berhasil, cocokkan tanggal WIB, jumlah rekaman, saldo, pemasukan, dan pengeluaran di pratinjau.

Untuk mengganti buku yang sudah berisi data, ekspor dahulu buku tujuan melalui **Profil → Cadangan terenkripsi**. Simpan berkas tersebut. Saat diminta, pilih kembali berkas pengaman dan buka dengan frasanya sendiri. Aplikasi membandingkan isi lengkap dan revisinya dengan buku saat ini. Bila ada perubahan sejak ekspor, buat salinan baru.

Setujui penggantian seluruh buku, lalu masukkan PIN tujuan jika aktif. Pemulihan mempertahankan pengaturan keamanan perangkat. Scheduler dijeda selama peninjauan. Pada komit, repositori memeriksa kembali revisi dan pengaman, mengganti seluruh koleksi dalam satu transaksi, lalu menaikkan revisi lokal. Identitas kejadian dan cursor jadwal ikut dipulihkan. Pembatalan sebelum komit mempertahankan buku tujuan. Browser memerlukan konteks aman yang mendukung Web Crypto, IndexedDB dan Web Locks.
