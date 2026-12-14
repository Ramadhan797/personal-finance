# Spesifikasi desain

Ukuran, koordinat dan warna di sini dibaca dari SVG yang diserahkan, dengan `viewBox="0 0 390 844"`. Angka merujuk ke satuan SVG pada frame sumber. Ukuran hit area dan safe area saat runtime divalidasi dengan ukuran perangkat. [Register SVG](references/README.md)

## Skala Lato

Seluruh elemen teks SVG yang diperiksa mendeklarasikan Lato dengan bobot **400**, **700**, atau **900**. Skala semantik berikut memakai nilai yang ditemukan. Peran yang berbeda dapat berbagi ukuran tanpa mengubah hirarki.

| Gaya | Ukuran / bobot | Contoh pada sumber |
| --- | --- | --- |
| Display nominal formulir | 37 / 700 | Nominal pengeluaran pada Tambah transaksi |
| Sambutan Beranda | 31 / 700 | Selamat datang |
| Display nominal kartu | 29 / 700 | Total saldo, arus kas bersih, dan anggaran bulan ini |
| Judul layar | 28 / 700 | Statistik, Transaksi, Tambah transaksi, Rencana keuangan, Asisten AI, Profil |
| Judul identitas/sambutan | 23 / 700, 21 / 700 | Sapaan Beranda dan nama Profil memakai 23. Sapaan kartu Asisten memakai 21 |
| Judul bagian | 20 / 900 | Aksi cepat, Tren arus kas, Target tabungan, Preferensi |
| Nominal metrik | 17 / 900 | Pemasukan/pengeluaran dan utang/piutang |
| Tindakan utama dan nominal draf | 16 / 700 | Simpan transaksi dan nominal draf Asisten |
| Baris utama | 15 / 700 | Nama/nominal transaksi, preferensi dan nilai pemilih. Sebagian teks padat memakai 14 / 700 |
| Isi dan pengantar | 14 / 400, 14 / 700 | Isi catatan/percakapan memakai 400. Pengantar di atas judul dan beberapa label memakai 700 |
| Label, pemilih dan tindakan sekunder | 13 / 700 atau 12 / 700 | Segmen dan label formulir 13. Label metrik, tautan bagian dan status 12 |
| Metadata dan hint | 12 / 400 atau 13 / 400 | Tanggal, dompet dan waktu dalam baris 12. Hint composer dan beberapa keterangan 13 |
| Dock | 11 / 700 aktif, 11 / 400 biasa | Empat label tujuan |
| Grafik | 10 / 400 sumbu, 11 / 400 legenda | Label skala, kelompok waktu dan seri |

Inisial avatar memakai 27 / 700. Huruf Rp dalam ilustrasi memakai ukuran tersendiri, termasuk 39 / 900 pada muka koin utama. Teks SVG memakai koordinat baseline dan perataan `text-anchor`. SVG tidak mendeklarasikan line height atau tracking global. Jarak antarbaseline pada contoh nama dan metadata transaksi adalah 18 satuan. Seluruh nominal Riwayat yang diperiksa berakhir di x=364 melalui `text-anchor="end"`. Lato Regular, Bold dan Black dari distribusi Google Fonts versi 2.015 yang dipakai untuk render uji memiliki fitur OpenType `tnum`. Penggunaan fitur tabular pada implementasi perlu diuji dengan format Rupiah yang digunakan aplikasi. [Lisensi dan asal Lato](asset-inventory.md#lato)

## Warna tema

| Peran | Terang | Gelap | Sumber atau lingkup |
| --- | --- | --- | --- |
| Kanvas | `#FFFFFF` | `#14102A` | Semua frame |
| Teks utama | `#171532` | `#FAF6FF` | Judul, isi, nilai baris |
| Teks sekunder umum | `#747384` | `#A8A3C1` | Label dan metadata frame 02–07 |
| Teks sekunder metrik Beranda | `#77768C` | `#B9B0D4` | Kartu arus kas Beranda |
| Panel/input | `#F7F7FA` | `#221B40` | Metrik, input, draf, composer. Metrik Beranda gelap memakai `#251D42` |
| Segmen/permukaan kontrol | `#EDECF5` | `#302653` | Latar segmented control, tombol ringan dan beberapa bidang ikon |
| Pemilihan/isi tindakan utama | `#261863` | `#7056B2` | Pilihan pada segmen dan CTA Simpan/Konfirmasi |
| Teks di atas kartu utama | `#FFFFFF` dan `#D5C9F1` | Sama | Nominal/judul dan label/isi sekunder |
| Aksen pengantar | `#A03E82` | `#E885CD` | Pengantar 02–07. Sapaan Beranda terang memakai `#D974BB` |
| Tautan bagian | `#7056B2` | `#BBA7F5` | Tautan sekunder 02–07. Detail Beranda gelap memakai `#8E72D6` |
| Bilah dock | `#261863` | `#211347` | Lima keluarga dengan dock |
| Isi dock | `#B8AFD6` biasa, `#D975BB` aktif | `#B8AFD6` biasa, `#E885CD` aktif | Beranda terang memakai `#D974BB` untuk keadaan aktif |
| Seri Statistik | `#7056B2` masuk, `#D975BB` keluar | `#7056B2` masuk, `#E885CD` keluar | Batang dan legenda. Grid `#E8E6F0` terang dan `#393052` gelap |

Kartu aksi Beranda memakai `#D974BB` untuk Pemasukan, `#7056B2` untuk Pengeluaran dan gradien violet pucat untuk Transfer. Ini warna peran pada frame yang diperiksa. [Audit pasangan kontras](visual-acceptance.md#temuan-pada-sumber)

## Gradien

Definisi di bawah berbentuk linear dengan `(x1,y1)=(0,0)`, `(x2,y2)=(0.8,1)`, satuan default `objectBoundingBox`, tanpa `gradientTransform`. Setiap gradien punya stop pada offset **0** dan **1**, dengan opacity default penuh. ID memakai prefiks `l` pada terang dan `d` pada gelap.

| Bagian | Akhiran ID | Stop 0 → 1 |
| --- | --- | --- |
| Kartu organik | `hero` | `#362477` → `#261863` terang, `#362477` → `#32216E` gelap |
| Tombol plus dock | `purple` | `#946FE7` → `#392170` |
| Tombol plus pada kartu Beranda | `pink` | `#EFC6EC` → `#A4448B` |
| Transfer | `violet` | `#E6D9FD` → `#AD91E1` |
| Muka/kilau/sisi koin | `gold`, `shine`, `edge` | `#FFF19D` → `#F2A127`, `#FFF7D1` → `#F8BC4D`, `#FFCE61` → `#CB7621` |
| Dompet, uang kertas, biru ilustrasi | `wallet`, `cash`, `blue` | `#FF8F7F` → `#D64472`, `#B2F7D8` → `#2AB991`, `#9D92F5` → `#5143A1` |

Sebagian definisi gradien disertakan di semua file walaupun tidak dirujuk oleh bentuk pada frame tersebut. [Inventaris aset](asset-inventory.md)

## Spasi dan ukuran yang terukur

| Elemen | Nilai pada frame sumber |
| --- | --- |
| Kanvas dan margin | 390 × 844, clip layar radius 44. Margin konten 26 kiri/kanan, lebar konten utama 338 |
| Header | Pengantar/judul 02–07 di baseline y=75/106. Beranda di y=77/111. Judul mulai x=26 pada Beranda, Statistik dan Profil, atau x=80 setelah tombol kembali |
| Tombol pada header | Kembali 42 × 42 radius 12 di (26,56). Tombol ikon kanan 44 × 44 radius 10 saat muncul |
| Kolom metrik | Lebar 161, gap 16, tinggi 88, radius 15 untuk kartu metrik Beranda, Statistik dan Rencana keuangan. Kartu saran Asisten memakai lebar/gap sama dengan tinggi 65 |
| Deret aksi Beranda | Lebar tiap kartu 130, gap 16, awal x=26, 172, dan 318. Clip penuh pada x=0–390 memperlihatkan sebagian kartu Transfer |
| Segmen | 338 × 42 radius 14. Pilihan 106,67 × 36 radius 11, inset vertikal 3. Pusat label x=82,33/195/307,67 |
| Riwayat dan Profil | Ikon 42 × 42 radius 13. Nama mulai x=82, 14 satuan setelah tepi kanan bidang ikon. Langkah baseline antarbaris dalam kelompok 64 |
| Formulir dan composer | Bidang utama 338 × 52 radius 15. Catatan 338 × 56 radius 15. Simpan 338 × 54 radius 27 dan composer 338 × 52 radius 26, keduanya mulai (26,758) |
| Batang Statistik | Lebar 19, radius 5, gap 4 dalam pasangan. Lajur baseline y=586. Sumbu y=492, 539, 586 dan interval pasangan 75 |

[Geometri kartu dan dock](geometry.md) · [Tabel frame dan checksum](references/README.md)
