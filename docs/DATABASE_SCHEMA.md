# Skema dan aturan buku lokal

**SQLite versi 2** memperluas migrasi v1 yang sudah diterbitkan. Saat membuka instalasi v1, migrasi menambah atribut dompet/kategori, membangun tabel transaksi baru, menyalin ID serta relasi lama, mengisi pengaturan dan memeriksa foreign key. Versi skema berubah dalam transaksi yang sama. Kegagalan menyebabkan rollback sehingga data v1 dapat dibuka kembali. Instalasi yang sudah memiliki dompet melewati onboarding.

| Tabel | Isi |
| --- | --- |
| wallets | ID stabil, nama, tipe, ikon, warna, saldo pembukaan, waktu pembuatan/perubahan dan status arsip |
| categories | ID, nama, jenis pemasukan/pengeluaran, induk opsional dengan jenis yang sama, posisi, ikon/warna, waktu dan status arsip |
| entries | ID, jenis, dompet asal, dompet tujuan atau kategori sesuai jenis, judul, nominal rupiah positif, waktu kejadian, catatan, waktu pembuatan/perubahan dan penanda hapus |
| settings | Satu baris untuk penyelesaian onboarding dan revisi buku |

- Migrasi menambahkan 19 kategori pengeluaran dan 6 kategori pemasukan ke buku baru. Pada v1, kategori utama bernama sama dipertahankan. Pengisian awal tidak diulang setelah v2, termasuk untuk kategori yang diubah atau diarsipkan. Tidak ada transaksi contoh dalam migrasi.
- Nama kategori wajib terisi dan unik dalam pasangan jenis dan induk, termasuk nama yang diarsipkan. Pembandingan memakai normalisasi Unicode NFKC, mengabaikan kapitalisasi serta spasi berlebih. Nama dompet unik untuk seluruh buku. Ubah nama memperbarui label pada riwayat melalui ID stabil.
- Mutasi memeriksa seluruh rantai induk. Kategori beserta turunannya tidak tersedia untuk transaksi baru selama kategori induk diarsipkan. Pengurutan memindahkan kategori di antara saudara yang aktif. Transaksi lama tetap dapat dibaca, termasuk jika dompet/kategorinya diarsipkan.
- Saldo dompet adalah saldo awal ditambah pemasukan, transfer masuk, dan koreksi tambah, dikurangi pengeluaran, transfer keluar, dan koreksi kurang. Saldo awal minimal nol. Pencatatan pengeluaran atau transfer yang melampaui dana tersedia diperbolehkan sehingga buku dapat mencerminkan saldo negatif. Total mencakup saldo dompet arsip agar pengarsipan tidak mengubah posisi keuangan.
- Transfer merupakan **satu catatan** dengan dua dompet berbeda. Ringkasan menerapkan kedua sisi sekaligus. Saldo awal, transfer dan koreksi dikecualikan dari pemasukan/pengeluaran. Penghapusan setelah konfirmasi menandai catatan sebagai diarsipkan dan mengeluarkannya dari semua perhitungan.
- Setiap nominal harus berupa integer aman. Agregasi memakai BigInt lalu memeriksa rentang integer aman sebelum dikonversi. Waktu kejadian disimpan sebagai epoch milidetik. Filter tanggal memakai interval dari tengah malam WIB hingga sebelum tengah malam setelah tanggal akhir.
- Tabel STRICT, referensi antarbaris, pemeriksaan bentuk transfer dan nominal, serta indeks waktu, dompet asal/tujuan, kategori dan urutan kategori berada di SQL. Semua nilai yang ditulis aplikasi memakai parameter. Adapter web menyimpan snapshot dalam IndexedDB dan menjalankan validator domain yang sama.
