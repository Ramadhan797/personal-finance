# Geometri pada frame sumber

Koordinat dimulai dari kiri atas pada `viewBox 0 0 390 844`. Kotak ukur di bawah berasal dari kurva yang dirender dan dibulatkan hingga dua desimal. Kotak kurva kartu mengabaikan ilustrasi, stroke dekoratif, dan tombol yang bertumpuk.

## Kartu organik

| Kartu dan pasangan SVG | Kotak kontur x, y, lebar, tinggi | Isi dan hubungan lapisan |
| --- | --- | --- |
| Saldo Beranda, `Financuy_V2` | 26, 168,74, 338, 157,03 | Bentuk atas dan bawah asimetris. Label/nominal/tanggal di x=46, baseline 210/254/278. Koin di kanan menonjol ke atas dan melewati tepi bawah kartu |
| Statistik, `02` | 26, 195, 338, 127 | Arus kas bersih di x=46. Tiga baseline 224/260/293. Koin di kanan, terpisah dari kolom teks |
| Tambah transaksi, `04` | 26, 199, 338, 144 | Nominal di x=46, baseline label/nilai/satuan 229/279/310. Ilustrasi dompet di kanan |
| Rencana, `05` | 26, 139, 338, 156 | Label, angka, sisa anggaran dan meter di x=46. Meter 250 × 9 pada y=249, contoh isi 190. Koin di kanan |
| Sambutan Asisten, `06` | 26, 139, 338, 120 | Salam dan keterangan di kolom kiri, koin di kanan |
| Profil, `07` | 26, 139, 338, 128 | Lingkaran avatar pusat (79,202), radius 34. Nama dan metadata mulai x=129 |

Pada kartu 02, 04, 05, 06 dan 07, sisi berada di x=26 dan x=364. Sambungan tepi atas dan bawah di x=50 dan x=340, dengan titik kontrol tengah di x=195. Kontrol kurva atas naik 8 satuan dari titik sambung dan kontrol bawah turun 8 satuan. Sisi vertikal disambung kurva sudut kuadratik. Beranda memakai kontur khusus. Titik sambung atasnya (48,173) dan (341,174), dengan kontrol (208,164). Titik sambung bawahnya (48,320) dan (343,321), dengan kontrol (192,331). Gunakan kontur masing-masing kartu dari SVG bila pemakaian aset telah diizinkan.

Kartu Beranda menempatkan tiga cincin di pusat (290,248), radius 83, 63, dan 43, dengan stroke 18. Opacity stroke masing-masing 7%, 9,5%, dan 12%. Koin utama memiliki muka elips yang dikelompokkan dengan transform posisi (305,211) dan rotasi 13°. Tombol plus pada kartu adalah lingkaran radius 25 berpusat (80,315) dengan gradien merah muda. Lapisan bayangannya bergeser ke (80,318).

## Navigasi cekung

Geometri dock identik di 10 SVG, yaitu dua varian Beranda, Statistik, Riwayat, Rencana dan Profil. Tambah transaksi memakai tombol simpan di bawah, sedangkan Asisten memakai composer.

| Bagian | Ukuran dan perilaku visual pada sumber |
| --- | --- |
| Bilah | x=0–390, y=742–844, kotak 390 × 102. Ujung luar dibulatkan melalui kurva kuadratik |
| Cekungan | Bahu kiri (104,744), bahu kanan (284,742), lebar bahu-ke-bahu 180. Titik tengah terdalam (195,790), 48 di bawah garis atas y=742 |
| Kurva cekungan kiri | Bahu → (154,765) dengan kontrol (133,744), lalu → (195,790) dengan kontrol (175,790) |
| Kurva cekungan kanan | Titik tengah → (237,765) dengan kontrol (216,790), lalu → bahu dengan kontrol (259,742) |
| Tombol tengah | Pusat (195,744), radius 37, puncak y=707, dasar y=781. Selisih di pusat terhadap dasar cekungan 9 satuan. Simbol plus putih di tengah |
| Tujuan dan urutan | Beranda, Dompet, aksi plus, Statistik, Profil. Pusat x untuk empat label adalah 43, 117, 268, 344. Baseline y=810. Ikon berpangkal y=770 |
| Seleksi | Beranda aktif pada Beranda, Riwayat dan Rencana. Statistik aktif pada Statistik. Profil aktif pada Profil. Keadaan Dompet aktif belum tersedia |
| Indikator gestur ilustratif | (136,832), 118 × 4, radius 2. Di perangkat, sediakan satu safe area dari sistem |

Tekan, fokus, area sentuh, animasi, posisi saat gulir, dan respons terhadap keyboard tidak ditentukan SVG. Saat implementasi disetujui, ukur hit area terpisah dari gambar, periksa overlap tombol dengan tujuan dock, dan uji konten terakhir serta safe area sekali pada perangkat. [Kriteria penerimaan](visual-acceptance.md)
