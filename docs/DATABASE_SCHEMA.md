# Skema dan aturan buku lokal

**Versi aktif adalah SQLite v5 pada iPhone dan IndexedDB v4 pada browser.** Migrasi SQLite berjalan berurutan. Versi 2 memperluas buku transaksi, v3 menambahkan anggaran, v4 menambahkan perencanaan, dan v5 menambahkan jadwal. Migrasi v5 hanya membuat tabel serta indeks baru. Pemeriksaan foreign key dan pembaruan `user_version` berada dalam transaksi migrasi. Kegagalan mengembalikan buku ke versi sebelumnya. Membuka kembali buku pada versi aktif melewati migrasi. Aplikasi menolak skema yang lebih baru dari dukungannya.

| Tabel | Isi |
| --- | --- |
| wallets | ID stabil, nama, tipe, ikon, warna, saldo pembukaan, waktu pembuatan/perubahan dan status arsip |
| categories | ID, nama, jenis pemasukan/pengeluaran, induk opsional dengan jenis yang sama, posisi, ikon/warna, waktu dan status arsip |
| entries | ID, jenis, dompet asal, dompet tujuan atau kategori sesuai jenis, judul, nominal rupiah positif, waktu kejadian, catatan, waktu pembuatan/perubahan dan penanda hapus |
| settings | Satu baris untuk penyelesaian onboarding dan revisi buku |
| budgets | ID stabil, nama, status arsip dan versi baris `updated_at` untuk memeriksa konflik edit |
| budget_rules | Aturan unik per pasangan `budget_id, start`. Memuat batas rupiah, kategori dan dompet opsional, jenis periode, durasi rentang khusus, perpanjangan dan pilihan ambang. `until` eksklusif menutup revisi lama |
| budget_alerts | Satu baris per kombinasi anggaran, awal periode dan ambang 50, 75, 90 atau 100. Identitas ini tetap sama ketika aplikasi dibuka ulang |
| goals | ID, nama, target rupiah, tenggat opsional, deskripsi, ikon, warna, prioritas, dompet pilihan, waktu pembuatan/perubahan dan arsip |
| allocations | Mutasi alokasi bertanda, waktu pencatatan, ID unik, target dan dompet sumber wajib. Nilai positif menyisihkan dana dan nilai negatif melepaskannya |
| obligations | Jenis utang/piutang, pokok awal, pihak, judul, tanggal mulai/jatuh tempo, catatan, cicilan acuan, status arsip dan waktu. Dompet pencairan terisi hanya untuk pencairan nyata |
| payments | Relasi ke kewajiban dan dompet, tanggal pembayaran, pokok, bunga, biaya, waktu dan penanda pembatalan. Referensi unik ke transaksi bunga/biaya mempertahankan hubungan setelah dibatalkan |
| schedules | ID tetap, waktu buat/ubah dan status aktif, jeda atau arsip. Status selesai dihitung setelah rangkaian berakhir dan tidak ada kejadian yang perlu ditinjau atau dikonfirmasi |
| schedule_rules | Revisi syarat jadwal, dompet, kategori/kewajiban, nominal, mode, pengingat, interval, tanggal acuan, batas akhir, masa berlaku dan indeks kejadian berikutnya. Kombinasi jadwal dan versi penerbitan unik |
| occurrences | Satu baris per jadwal dan tanggal jatuh tempo WIB. Referensi gabungan memastikan revisi berasal dari jadwal yang sama. Referensi unik ke transaksi atau pembayaran menjaga jejak pencatatan dan pembatalan |

- Migrasi menambahkan 19 kategori pengeluaran dan 6 kategori pemasukan ke buku baru. Pada v1, kategori utama bernama sama dipertahankan. Pengisian awal tidak diulang setelah v2, termasuk untuk kategori yang diubah atau diarsipkan. Tidak ada transaksi contoh dalam migrasi.
- Nama kategori wajib terisi dan unik dalam pasangan jenis dan induk, termasuk nama yang diarsipkan. Pembandingan memakai normalisasi Unicode NFKC, mengabaikan kapitalisasi serta spasi berlebih. Nama dompet unik untuk seluruh buku. Ubah nama memperbarui label pada riwayat melalui ID stabil.
- Mutasi memeriksa seluruh rantai induk. Kategori beserta turunannya tidak tersedia untuk transaksi baru selama kategori induk diarsipkan. Pengurutan memindahkan kategori di antara saudara yang aktif. Transaksi lama tetap dapat dibaca, termasuk jika dompet/kategorinya diarsipkan.
- Saldo dompet mencakup saldo awal, arus transaksi dan mutasi pokok pinjaman. Pencairan utang dan penerimaan pokok piutang menambah saldo, sedangkan penyaluran piutang dan pembayaran pokok utang menguranginya. Saldo awal minimal nol. Pencatatan pengeluaran atau transfer yang melampaui dana tersedia diperbolehkan sehingga buku dapat mencerminkan saldo negatif. Total mencakup saldo dompet arsip agar pengarsipan tidak mengubah posisi keuangan.
- Transfer merupakan **satu catatan** dengan dua dompet berbeda. Ringkasan menerapkan kedua sisi sekaligus. Saldo awal, transfer dan koreksi dikecualikan dari pemasukan/pengeluaran. Penghapusan setelah konfirmasi menandai catatan sebagai diarsipkan dan mengeluarkannya dari semua perhitungan.
- Setiap nominal harus berupa integer aman. Agregasi memakai BigInt lalu memeriksa rentang integer aman sebelum dikonversi. Waktu kejadian disimpan sebagai epoch milidetik. Filter tanggal memakai interval dari tengah malam WIB hingga sebelum tengah malam setelah tanggal akhir.
- Tabel buku keuangan v1/v2 memakai STRICT. Referensi antarbaris, pemeriksaan bentuk transfer dan nominal, serta indeks waktu, dompet asal/tujuan, kategori dan urutan kategori berada di SQL. Semua nilai yang ditulis aplikasi memakai parameter. Adapter web menyimpan snapshot dalam IndexedDB dan menjalankan validator domain yang sama.

## Persistensi anggaran

Setiap aturan merujuk definisi anggaran melalui foreign key. ID kategori dan dompet dapat bernilai `NULL` untuk cakupan semua. Nominal batas wajib integer antara 1 dan 9.007.199.254.740.991. Empat bit terendah pada `warnings` mengaktifkan ambang 50%, 75%, 90%, dan 100% secara berurutan. Nilai nol mematikan semua peringatan.

Satu aturan mewakili rangkaian periode dengan konfigurasi yang sama. Tanggal awal periode dan ID anggaran mengidentifikasi periode historis. Mengubah batas pada bulan baru menyimpan aturan baru dan menutup aturan lama. Riwayat memperoleh batas dari aturan yang berlaku saat itu dan pemakaian dari transaksi yang masih aktif. Perpanjangan dapat dihitung kembali dari tanggal tanpa menulis saldo, membuat transaksi atau menggandakan periode.

IndexedDB mempertahankan object store `buku` dan kunci `lokal`. Upgrade `keuangan-pribadi` menambahkan koleksi anggaran untuk buku v1 dan empat koleksi perencanaan untuk buku sebelum v3. Isi lama dan revisinya dipertahankan dalam transaksi upgrade IndexedDB. Kedua adapter menjalankan perintah domain yang sama serta menyimpan aturan, peringatan dan revisi buku secara atomik.


## Integritas perencanaan

Tabel perencanaan SQLite memakai STRICT, foreign key serta batas integer aman. Indeks alokasi mencakup target dan dompet. Indeks pembayaran mencakup kewajiban dan tanggal. Kunci mutasi dan pembayaran mencegah penyisipan ganda. Pada kedua adapter, revisi buku, versi baris editor dan seluruh perubahan keuangan diperiksa dalam satu operasi atomik. Saldo dompet, total alokasi, jumlah pokok tersisa, status dan persentase dihitung saat dibaca.

## Ketahanan pencatatan terjadwal

IndexedDB v4 menambahkan tiga koleksi jadwal yang kosong pada snapshot lama dalam transaksi upgrade. Nilai buku dan nomor revisi yang sudah ada dipertahankan. SQLite memeriksa keunikan pasangan jadwal dan jatuh tempo di basis data. Kedua adapter menghasilkan ID yang sama dari pasangan itu dan menyimpan posisi pemrosesan, kejadian, transaksi atau pembayaran, peringatan anggaran, serta revisi buku secara atomik. Tanggal aktual berasal dari transaksi atau pembayaran tertaut. Kursor hanya mempercepat pencarian tanggal berikutnya.

Kejadian tercatat memiliki tepat satu tautan ke transaksi biasa atau pembayaran kewajiban. Pada pembatalan, tautan dan identitas kejadian tetap tersimpan. Kejadian yang masih terjadwal di masa depan dihitung dari aturan. Membaca kalender tidak membuat transaksi.
