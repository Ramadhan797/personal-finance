# Sistem desain

Token runtime berada di src/design/theme.ts. Pertahankan kanvas #141326, panel #262450, label saldo #E3B53C, dan tiga aksen kategori yang diturunkan dari Home. Gunakan Syne untuk judul sambutan serta DM Sans untuk data. Perbedaan pemasukan dan pengeluaran memiliki label serta tanda yang tetap dapat dibaca tanpa warna.

Komponen fase pertama mencakup cincin persentase, baris transaksi, ikon navigasi, tombol tambah dan lembar rincian. Jarak 8, 20, serta radius kartu 20 berasal dari file. Radius navigasi 26, warna muted, saldo lebih besar, dan cincin 84 adalah penyesuaian produk. Baris dapat bertambah tinggi untuk teks panjang. Ikon navigasi dan tombol tambah memiliki sasaran sentuh minimal 44.

## Rencana Liquid Glass

| Permukaan | Rencana pada iOS yang mendukung | Fallback |
| --- | --- | --- |
| Navigasi bawah dan kontrol kembali | Material native yang menanggapi konten dan safe area | Dock solid kontras tinggi dengan garis batas |
| Tombol aksi mengambang | Permukaan kaca untuk ikon dengan aksen produk | Tombol gradasi hangat 44 poin |
| Lembar modal | Terapkan material pada chrome dan pertahankan isi terbaca | Panel solid dengan pegangan dan tombol tutup |
| Titik masuk AI | Tambahkan setelah provider tersedia dan ada fungsi yang dapat digunakan | Tombol berlabel dengan permukaan solid |

Fase ini memakai fallback. Sebelum mengaktifkan efek, uji ketersediaan API native, Reduce Transparency, kontras, VoiceOver, ukuran teks besar dan frame time pada iPhone sasaran. Reanimated belum diperlukan untuk kontrol fase pertama.
