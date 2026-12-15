# Asal, lisensi, dan persetujuan aset

[Manifest](ASSET_MANIFEST.json) mencatat URL per berkas, versi atau commit, pembuat, izin redistribusi, notice, SHA-256, dimensi asli dan peran. Path relatif terhadap folder dokumen kecuali bila ditandai `repository_root`. Berkas di `assets/` adalah salinan asli untuk evaluasi. Hanya contact sheet yang mengubah ukuran dan mengomposisikan gambar.

| Sumber | Bukti dan syarat |
|---|---|
| Microsoft Fluent UI Emoji | Enam file berlisensi MIT, hak cipta Microsoft Corporation. Pembuat dicatat sebagai tim Microsoft Fluent Design; kredit per ilustrator tidak tercantum di sumber. Arsip Git mencatat penambahan awal keenam berkas pada 5 Agustus 2022 dan byte identik dengan versi yang ditinjau. Pertahankan copyright dan teks izin MIT saat mendistribusikan aset atau turunan. [Sumber](https://github.com/microsoft/fluentui-emoji/tree/1ffb34c752ecf5d402f04cfb4b392c77f57c54bc) · [Notice](assets/licenses/fluentui-emoji.txt) |
| Lucide | Sembilan belas SVG 24 × 24; kredit kontributor masing-masing memakai metadata upstream. Ikon `plus`, `arrow-down-left`, `arrow-up-right`, dan `shopping-bag` berada dalam daftar turunan Feather (MIT, Cole Bemis). Lima belas lainnya memakai ISC (Lucide Icons and Contributors). Pertahankan berkas lisensi hulu lengkap saat distribusi, termasuk bagian MIT. [Sumber](https://github.com/lucide-icons/lucide/tree/be85796d945d8cdbda1a65a811d5ed3fb1dc423f) · [Notice](assets/licenses/lucide.txt) |
| Lato | Łukasz Dziedzic, SIL OFL 1.1. Gunakan Regular, Bold dan Black yang telah diverifikasi pada fondasi Violet. Lisensi dan hak cipta mengikuti distribusi font. Aturan Reserved Font Name berlaku untuk versi modifikasi dan font tidak dijual tersendiri. [Font](https://fonts.google.com/specimen/Lato) · [Notice yang sudah ada](../../../src/design/soft-playful/fonts/OFL.txt) |
| 3dicons | Vijay Verma (realvjy), diidentifikasi dalam `package.json`. README upstream menyatakan desain dibuat di Blender. Repo resmi memuat CC0 1.0 dan mengarahkan ke varian `color` di CDN. Kelima URL kandidat mengembalikan HTTP 403 dari lingkungan ini. Byte, dimensi, dan kesesuaian final belum diverifikasi. Manifest menyimpan sumber tanpa menandai berkas sebagai redistributabel. [Repo & lisensi](https://github.com/realvjy/3dicons/tree/8884d59e68a7bae0e0e2163af5b6c2ad992c01c8) · [Katalog](https://3dicons.co/) |

Lisensi aset mencakup hak cipta sesuai notice. Persetujuan pemakaian Finny sebagai identitas produk tetap diperlukan, termasuk penilaian risiko kemiripan dan non-eksklusivitas. Pertahankan atribusi aset saat pengemasan produksi dan cantumkan notice per pustaka. Notice Lato mengikuti font ke modul desain bersama.

## Kandidat Finny untuk dipilih

| Kandidat | Cocok untuk | Keputusan terbuka |
|---|---|---|
| A · Fluent Fox 3D | Referensi Finny memakai volume, warna oranye hangat dan bentuk membulat. Versi Microsoft paling dekat untuk siluet wajah dan kedalaman di hero. | Render 256 px, wajah saja, tanpa kacamata atau properti. Uji ukuran aktual di perangkat retina, terutama slot onboarding 234 × 256 pt. |
| B · Fluent Fox Color | Wajah vektor, bisa diskalakan dan terbaca sebagai avatar Beranda/Profil. | Gaya lebih datar dan hanya satu ekspresi. Perlu uji renderer karena SVG memakai filter. |

Kedua kandidat berasal dari publikasi desain Microsoft yang dapat ditelusuri ke aset tahun 2022. Pilih satu kandidat, biarkan slot dekoratif kosong, atau pesan ilustrasi orisinal non-AI dengan izin eksplisit bila pose/konsistensi merek menjadi syarat. Pose rubah dengan kacamata, celengan, laptop, dan lencana khusus masih kosong. Pig Face adalah wajah babi; pemakaiannya sebagai aksen Dana Darurat perlu disetujui. Coin adalah koin generik. Tampilan koin Rupiah, ilustrasi dompet dan transfer 3D masih menunggu verifikasi. Ikon Lucide `wallet` dan `arrow-left-right` menerangkan aksi pada ukuran kontrol.

Contact sheet memakai aset Fluent/Lucide asli dan panel skematik untuk membandingkan konteks. Ilustrasi AI dari arsip dan kedua referensi Dribbble tidak digunakan. [Contact sheet](ASSET_CONTACT_SHEET.png)
