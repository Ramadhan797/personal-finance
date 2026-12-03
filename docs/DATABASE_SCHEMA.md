# SQLite lokal

Berkas keuangan.db dibuat oleh expo-sqlite saat Beranda iOS rilis dibuka. Migrasi v1 membangun tiga tabel STRICT tanpa mengisi contoh data. Waktu transaksi berupa epoch milidetik UTC, dan tampilan memakai Asia/Jakarta.

| Tabel | Isi dan aturan |
| --- | --- |
| wallets | ID teks, nama, penanda arsip. Satu dompet dapat memiliki banyak transaksi. |
| categories | ID teks, jenis income/expense, nama, ikon, warna, penanda arsip, serta parent_id opsional. Foreign key gabungan mewajibkan jenis induk yang sama. |
| entries | ID teks, dompet, kategori, jenis, judul, nominal bulat positif dalam batas integer aman JS, waktu kejadian. Jenis dan kategori harus sesuai. |

Indeks waktu dan ID mendukung urutan terbaru yang stabil. Saldo adalah total pemasukan dikurangi pengeluaran. Membuka ulang versi 1 tidak mengubah data. DDL dan pembaruan PRAGMA user_version berada dalam transaksi yang sama. Versi lebih tinggi memicu kegagalan terbaca dan mempertahankan skema aslinya.

Pada fase tulis, buat ID stabil, tegakkan larangan siklus kategori bertingkat dan arsipkan dompet/kategori bersejarah. Tambahkan transfer sebagai pasangan perpindahan dalam satu transaksi SQL dengan referensi bersama. Perluas anggaran, target, utang dan pengulangan melalui migrasi baru yang diuji pada salinan data versi lama.
