# Inventaris aset dan lisensi

Catatan di arsip menyebut **Crypto Wallet App (Community), Nickelfox** sebagai referensi dan meminta lisensi dipastikan sebelum publikasi portofolio. Arsip menyediakan vektor inline tetapi tidak memberikan URL resource tepat, manifest pembuat tiap grup, atau bukti izin distribusi. Lisensi merek dan ilustrasi belum dapat diverifikasi. Simpan hash file dan ID grup untuk menghubungkan calon aset ke sumber yang benar. [Register arsip](references/README.md)

| Aset | Sumber dan penempatan | Keputusan penggunaan ulang |
| --- | --- | --- |
| Lato Regular, Bold dan Black | Deklarasi 400, 700, 900 di semua SVG. Distribusi Google Fonts v2.015 dipakai untuk render uji | Lisensi distribusi Google Fonts terverifikasi. File font tidak dibundel di handoff |
| Koin bertumpuk dan muka koin Rp | Grup `rupiah-coins` pada Beranda, Statistik, Rencana dan Asisten. Gradasi `gold`, `edge`, dan `shine` dengan transform khusus tiap kartu | Grup vektor yang sama secara visual dapat diaudit sebagai keluarga. Pastikan pemegang hak sebelum menyalin grup vektor |
| Ilustrasi pemasukan | `income-art` pada Beranda, koin dan elemen biru | Catat grup, `viewBox` hasil ekstraksi dan referensi gradien. Izin publikasi belum terbukti |
| Ilustrasi dompet pengeluaran | `expense-art` pada Beranda dan Tambah transaksi, dengan transform berbeda. Memakai `wallet` dan `cash` | Identifikasi master dan pertahankan skala/rotasi per layar pada catatan penggunaan. Izin publikasi belum terbukti |
| Ilustrasi transfer | `transfer-art` pada Beranda, muka koin dan panah dua arah | Catat clip deret terpisah dari batas ilustrasi. Izin publikasi belum terbukti |
| Ikon dan avatar | Path inline untuk kontrol, dock, kategori dan pengaturan. Profil memiliki lingkaran avatar dan inisial hidup | Sumber set ikon belum terbukti. Nama BCA/DANA dan nama toko yang muncul merupakan label contoh dengan izin penggunaan merek yang belum diketahui |
| Kontur kartu dan dock | Path inline, `balance-card` di Beranda, serta path dock dan tombol plus pada lima pasang frame | Handoff mendokumentasikan pengukuran. Salinan vektor dan raster ditahan hingga haknya dapat diperiksa |
| Simbol sistem pada mockup | Status bar, kapsul kamera, indikator gestur di ekspor | Referensi komposisi mockup. Status bar dan inset di aplikasi mengikuti perangkat |
| Ikon peluncuran aplikasi saat ini | `assets/brand/icon.png`, `assets/brand/launch-mark.png` pada checkpoint | Hubungan dengan Violet Fintech V2.0 belum terverifikasi |

## Lato

Google Fonts mencatat Lato karya Łukasz Dziedzic di bawah **SIL Open Font License 1.1**, dengan Reserved Font Name **Lato**. Font dari distribusi tersebut dapat dibundel atau ditanam dengan pemberitahuan hak cipta dan lisensi. Font tidak boleh dijual sendiri dan varian modifikasi tunduk pada pembatasan nama cadangan. SVG tidak menetapkan versi font. Versi 2.015 dari distribusi Google Fonts dipakai sebagai sumber uji yang dapat ditelusuri. [Teks OFL](https://github.com/google/fonts/blob/main/ofl/lato/OFL.txt) · [Metadata Lato](https://github.com/google/fonts/blob/main/ofl/lato/METADATA.pb)

## Metadata sebelum memasukkan aset ke aplikasi

Catat ID aset, file sumber dan SHA-256, ID grup atau layer, keadaan dan tema, bounding box, transform, referensi gradien/clip, pemegang hak, lisensi, teks atribusi, serta izin untuk repo dan bundel. Simpan asli yang diterima sebagai bahan verifikasi. Untuk salinan yang diizinkan, gunakan SVG statis dengan referensi internal dan catat checksum versi yang disanitasi. Empat belas SVG yang diperiksa tidak memuat skrip, event handler, `foreignObject`, entitas XML tambahan, atau referensi jaringan.
