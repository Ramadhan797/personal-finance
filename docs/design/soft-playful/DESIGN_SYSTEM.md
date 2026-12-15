# Financuy · Soft Playful Fintech P2.2

Basis kode `902feb30b0327319b85f11fc5cf2a378c3e38d18`. Acuan kreatif adalah mockup empat layar yang disetujui pengguna. Handoff mengukur adaptasi P2.1 dari 32 SVG (16 keluarga × Terang/Gelap, 390 × 844) dan membandingkannya dengan pratinjau masing-masing. Angka di bagian spesifikasi berasal dari SVG adaptasi, tanpa klaim sebagai ukuran layer mockup. Arsip, mockup, dan raster tertanam tetap bersifat privat. Dua referensi eksternal tercatat sebagai inspirasi. Akses ke keduanya mengembalikan HTTP 403 saat audit, jadi penilaian visual menggunakan materi terlampir. [Smart Finance App](https://dribbble.com/shots/26605419-Smart-Finance-App) · [Gamified Finance App](https://dribbble.com/shots/26427219-Gamified-Finance-App)

## Tipografi dan nominal

Gunakan tiga bobot Lato yang sudah disimpan untuk fondasi Violet. Ukuran/tinggi baris berikut adalah token yang diusulkan untuk implementasi. SVG menyimpan ukuran dan baseline, sehingga tinggi baris perlu diuji di perangkat.

| Peran | Ukuran/tinggi baris (pt) | Bobot |
|---|---:|---:|
| Nominal hero | 29/35, hingga 36/43 bila ruang cukup | 900 |
| Judul halaman | 27/33 | 900 |
| Judul bagian | 18/24 | 900 |
| Nominal baris, aksi | 14/20 | 700 |
| Isi | 14/20 | 400 |
| Metadata, label segmen | 12/16 | 400 atau 700 |
| Label dock | 11/14 | 700 aktif, 400 lainnya |

SVG memakai 9–11 pt pada sebagian indikator dan keterangan. Naikkan teks penting ke ≥12 pt dengan reflow, lalu tinjau tampilan. Gunakan format Rupiah terpusat, nominal rata kanan dalam daftar, dan angka tabular. Verifikasi lebar digit pada font aktual, termasuk fallback, nominal negatif, dan batas integer yang sudah diterapkan aplikasi.

## Palet semantik dari SVG

| Peran | Terang | Gelap |
|---|---|---|
| Kanvas | `#FCFAFE` | `#171532` |
| Teks utama / sekunder | `#201A2C` / `#6D647C` | `#FAF6FF` / `#BCB2D0` |
| Panel netral / pemisah | `#F5F1F9` / `#E7E0EE` | `#292344` / `#3D3455` |
| Lavender / aksen | `#E9D9FC` / `#7056B2` | `#392953` / `#C6A5F4` |
| Sage / pemasukan | `#E7F1DE` / `#3B6A36` | `#2D4535` / `#B8E498` |
| Peach / pengeluaran | `#F9E6E0` / `#A53667` | `#4B303C` / `#FFB1D0` |
| Biru / jadwal | `#E3EDF8` / `#3566A1` | `#2C3C56` / `#B1D0F5` |
| Hero gradien (0 → 100%) | `#A874DE → #6541B2` | `#604197 → #39216E` |
| Dock / terpilih / biasa | `#261863` / `#F1A0DC` / `#BFB4E4` | sama |
| FAB gradien (0 → 100%) | `#9872DF → #392170` | sama |

Gradien hero dari (0,0) ke (0,9;1) dan FAB dari (0,0) ke (1,1) dalam koordinat relatif bidang. Lavender menandai seleksi dan aksen. Sage dan peach mendampingi ikon dan label pemasukan/pengeluaran. Ikuti peran dari layar dan definisikan token CTA terpisah dari warna aksen bila kontras berbeda. [Audit kontras dan kandidat](VISUAL_ACCEPTANCE.md)

## Geometri dan komponen

- Margin horizontal 20 pt, kolom isi 350 pt pada lebar 390. Gunakan ritme 4/8/12/16/20/24 pt. Ukuran terukur untuk pasangan kartu Statistik 168 + 14 + 168 pt, aksi Beranda 80 × 73 pt (radius 22) dan baris aktivitas 350 × 64 pt (radius 18, sela 4).
- Hero organik Beranda memakai amplop desain x20–370, y120–290. Sisi vertikal, bahu membulat, tepi atas dan bawah berombak dangkal. Path lokal untuk amplop 350 × 170 adalah `M0 28 Q0 5 27 6 Q168 16 322 3 Q350 0 350 29 L350 146 Q350 170 324 170 Q175 162 25 170 Q0 170 0 144Z`. Pertahankan kedalaman kurva saat isi berubah. Beri kolom teks ruang sendiri dan kecilkan atau pindahkan aksen saat teks membesar.
- Ringkasan memakai perataan label dan jumlah, dengan tanda atau ikon bila penting. Segmen Statistik 350 × 42 pt, radius 14. Panel netral radius 18–22. Kotak pesan Asisten 350 × 54 pt, radius 27. Gambar dipasang `contain` dalam slot rujukan, tanpa merentangkan aset atau menumpuknya di atas nominal.
- Gunakan konsep `OrganicCard`, `SummaryCard`, `SectionHeading`, dan `ConcaveNavigation` dari Violet. Kartu aksi Violet 130 × 149 berbeda dari grid aksi P2.1. Pertahankan kontrak label dan target sentuhnya, lalu buat varian grid selama implementasi. Token Violet tetap dipakai oleh showcase lama. [Geometri Violet](../violet-fintech/geometry.md)

## Navigasi concave

Di frame P2.1, dock 390 × 102 mulai y742 dan selebar kanvas. Titik pusat FAB (195,744) dengan radius 37 (diameter 74), sehingga tepi atas y707 dan overhang 35 pt. Lengkung tengah mencapai y790. Pusat label berada di x43/117/268/344, baseline y810. Bentuk sumber:

```svg
M0 766 Q0 742 24 742 L104 744 Q133 744 154 765 Q175 790 195 790
Q216 790 237 765 Q259 742 284 742 H366 Q390 742 390 766 V808
Q390 844 354 844 H36 Q0 844 0 808Z
```

Fondasi Violet berbagi titik tengah lekukan, label, dan FAB. P2.1 membulatkan bahu dan sudut bawah pada SVG. Pertahankan posisi pusat, potong lintasan responsif dengan lebar, dan uji clearance untuk area sentuh. Sudut bawah dan inset mengikuti viewport/perangkat. Status bar, pulau kamera dan home indicator di mockup adalah ilustrasi konteks, disediakan OS saat implementasi. P2.1 menggambar dock pada sembilan keluarga, termasuk beberapa layar dalam stack. Visibilitas dock produksi dan semantik tombol kembali perlu diputuskan sebelum mengubah navigasi. [Peta rute](SCREEN_ROUTE_MAP.md)

## Grafik

| Layar | Geometri / tampilan sumber | Aturan implementasi |
|---|---|---|
| Beranda | Batang vertikal bulanan Jul–Des, sudut membulat, violet muda dan batang periode terakhir lebih pekat, dalam panel 350 × 91. | Ambil periode aktual; tampilkan nilai dan ringkasan tren dengan label. |
| Statistik | Donut berpusat (115,320), r83, stroke 11, mulai jam 12, cap bulat dengan sela 6 unit. Seri `#8664D4`, `#D975BB`, `#A8C47C`, `#A8A3C1`; legenda 42/18/16/24%. | Persentase dari total yang sama. Nama kategori + nilai + persentase terhubung ke titik. Sediakan alternatif teks dan tangani total nol. |
| Asisten | Garis historis violet 3 pt berujung bulat di panel 350 × 141. | Data historis saja. Tampilkan rentang tanggal, titik data nyata dan satuan. Pastikan interpolasi visual tidak menyiratkan data tambahan. |
| Tabungan & Anggaran | Progress horizontal berujung bulat, label jumlah dan persentase terpisah. | Tangani target nol dan situasi melebihi batas. Label aktual tetap tersedia saat batang penuh. |

Komposisi mengutamakan keputusan finansial, dengan satu fokus ilustrasi per area. Beri pembaca layar ringkasan angka dan status; ilustrasi dekoratif disembunyikan dari urutan fokus.

## Slot ilustrasi pada 390 × 844

Kotak ditulis sebagai `(x,y; lebar×tinggi)` dan berlaku untuk kedua tema. Koordinat mengukur amplop gambar di SVG. Aset dengan tepi transparan perlu dinilai berdasarkan area visualnya di dalam kotak.

| Keluarga | Slot hasil inspeksi |
|---|---|
| 01 Beranda | Avatar (20,53; 48×48), aksen hero (245,121; 125×133). |
| 02 Statistik | Pusat donut (73,242; 84×85), target aktif (31,575; 53×53). |
| 03 Tabungan | Hero (242,150; 122×112), dua target (30,358; 58×58) dan (30,458; 58×58), tiga badge pada x40/159/278 dan y577 (72×65). |
| 04 Asisten | Aksen hero (246,153; 116×104). |
| 05 Dompet | Aksen hero (248,159; 111×114). |
| 06 Detail Dompet | Aksen hero (248,161; 111×114). |
| 07 Riwayat | Tanpa ilustrasi raster. |
| 08 Tambah Transaksi | Aksen hero (248,214; 105×105). |
| 09 Transfer | Aksen hero (250,224; 104×89). |
| 10 Anggaran | Aksen hero (253,162; 105×106). |
| 11 Utang & piutang | Aksen hero (253,164; 100×100). |
| 12 Profil | Aksen profil (31,158; 89×96). |
| 13 Onboarding | Ilustrasi pembuka (78,152; 234×256). |
| 14 PIN, 15 Face ID | Tanpa ilustrasi raster. |
| 16 Rencana Keuangan | Aksen hero (245,163; 117×110). |

[Inventaris dan keputusan per peran](ASSET_LICENSES.md) · [Contact sheet](ASSET_CONTACT_SHEET.png)
