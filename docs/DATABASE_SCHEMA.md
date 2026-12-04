# Skema dan aturan buku lokal

**Versi aktif adalah SQLite v3 di iPhone dan IndexedDB v2 di browser.** Migrasi SQLite v2 → v3 menambahkan tiga tabel anggaran pada buku yang sudah ada. Dompet, kategori, transaksi, status onboarding dan revisi buku dipertahankan. Pembuatan tabel, pemeriksaan foreign key dan pengaturan `PRAGMA user_version=3` berjalan dalam satu transaksi. Jika salah satu langkah gagal, SQLite mengembalikan data dan versi sebelumnya. Pembukaan ulang v3 melewati migrasi, sedangkan aplikasi menolak skema yang lebih baru.

Buku v1 melewati migrasi v2 dan v3 secara berurutan dalam transaksi yang sama. Saat membuka instalasi v1, migrasi menambah atribut dompet/kategori, membangun tabel transaksi baru, menyalin ID serta relasi lama, mengisi pengaturan dan memeriksa foreign key. Versi skema berubah dalam transaksi yang sama. Kegagalan menyebabkan rollback sehingga data v1 dapat dibuka kembali. Instalasi yang sudah memiliki dompet melewati onboarding.

| Tabel | Isi |
| --- | --- |
| wallets | ID stabil, nama, tipe, ikon, warna, saldo pembukaan, waktu pembuatan/perubahan dan status arsip |
| categories | ID, nama, jenis pemasukan/pengeluaran, induk opsional dengan jenis yang sama, posisi, ikon/warna, waktu dan status arsip |
| entries | ID, jenis, dompet asal, dompet tujuan atau kategori sesuai jenis, judul, nominal rupiah positif, waktu kejadian, catatan, waktu pembuatan/perubahan dan penanda hapus |
| settings | Satu baris untuk penyelesaian onboarding dan revisi buku |
| budgets | ID stabil, nama, status arsip dan versi baris `updated_at` untuk memeriksa konflik edit |
| budget_rules | Aturan unik per pasangan `budget_id, start`. Memuat batas rupiah, kategori dan dompet opsional, jenis periode, durasi rentang khusus, perpanjangan dan pilihan ambang. `until` eksklusif menutup revisi lama |
| budget_alerts | Satu baris per kombinasi anggaran, awal periode dan ambang 50, 75, 90 atau 100. Identitas ini tetap sama ketika aplikasi dibuka ulang |

- Migrasi menambahkan 19 kategori pengeluaran dan 6 kategori pemasukan ke buku baru. Pada v1, kategori utama bernama sama dipertahankan. Pengisian awal tidak diulang setelah v2, termasuk untuk kategori yang diubah atau diarsipkan. Tidak ada transaksi contoh dalam migrasi.
- Nama kategori wajib terisi dan unik dalam pasangan jenis dan induk, termasuk nama yang diarsipkan. Pembandingan memakai normalisasi Unicode NFKC, mengabaikan kapitalisasi serta spasi berlebih. Nama dompet unik untuk seluruh buku. Ubah nama memperbarui label pada riwayat melalui ID stabil.
- Mutasi memeriksa seluruh rantai induk. Kategori beserta turunannya tidak tersedia untuk transaksi baru selama kategori induk diarsipkan. Pengurutan memindahkan kategori di antara saudara yang aktif. Transaksi lama tetap dapat dibaca, termasuk jika dompet/kategorinya diarsipkan.
- Saldo dompet adalah saldo awal ditambah pemasukan, transfer masuk, dan koreksi tambah, dikurangi pengeluaran, transfer keluar, dan koreksi kurang. Saldo awal minimal nol. Pencatatan pengeluaran atau transfer yang melampaui dana tersedia diperbolehkan sehingga buku dapat mencerminkan saldo negatif. Total mencakup saldo dompet arsip agar pengarsipan tidak mengubah posisi keuangan.
- Transfer merupakan **satu catatan** dengan dua dompet berbeda. Ringkasan menerapkan kedua sisi sekaligus. Saldo awal, transfer dan koreksi dikecualikan dari pemasukan/pengeluaran. Penghapusan setelah konfirmasi menandai catatan sebagai diarsipkan dan mengeluarkannya dari semua perhitungan.
- Setiap nominal harus berupa integer aman. Agregasi memakai BigInt lalu memeriksa rentang integer aman sebelum dikonversi. Waktu kejadian disimpan sebagai epoch milidetik. Filter tanggal memakai interval dari tengah malam WIB hingga sebelum tengah malam setelah tanggal akhir.
- Tabel buku keuangan v1/v2 memakai STRICT. Referensi antarbaris, pemeriksaan bentuk transfer dan nominal, serta indeks waktu, dompet asal/tujuan, kategori dan urutan kategori berada di SQL. Semua nilai yang ditulis aplikasi memakai parameter. Adapter web menyimpan snapshot dalam IndexedDB dan menjalankan validator domain yang sama.

## Persistensi anggaran

Setiap aturan merujuk definisi anggaran melalui foreign key. ID kategori dan dompet dapat bernilai `NULL` untuk cakupan semua. Nominal batas wajib integer antara 1 dan 9.007.199.254.740.991. Empat bit terendah pada `warnings` mengaktifkan ambang 50%, 75%, 90%, dan 100% secara berurutan. Nilai nol mematikan semua peringatan.

Satu aturan mewakili rangkaian periode dengan konfigurasi yang sama. Tanggal awal periode dan ID anggaran mengidentifikasi periode historis. Mengubah batas pada bulan baru menyimpan aturan baru dan menutup aturan lama. Riwayat memperoleh batas dari aturan yang berlaku saat itu dan pemakaian dari transaksi yang masih aktif. Perpanjangan dapat dihitung kembali dari tanggal tanpa menulis saldo, membuat transaksi atau menggandakan periode.

IndexedDB mempertahankan object store `buku` dan kunci `lokal`. Transaksi upgrade database `keuangan-pribadi` menambahkan koleksi anggaran kosong pada snapshot v1 sambil mempertahankan isi dan revisinya. Kedua adapter menjalankan perintah domain yang sama serta menyimpan aturan, peringatan dan revisi buku secara atomik.
