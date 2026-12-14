# Pemetaan layar dan rute

Pemetaan memakai isi 14 SVG yang diserahkan. Nama file dan varian tercatat di [register referensi](references/README.md). Inventaris fungsi produksi di bawah merujuk ke checkpoint aplikasi. [Rute produksi](https://github.com/Ramadhan797/personal-finance/tree/083f0610cf074b508603cf9d3104fe808a7e8fc0/src/app)

## Frame yang disetujui dan tujuannya

| Pasangan SVG terang/gelap | Rute atau area produksi | Cakupan yang terlihat |
| --- | --- | --- |
| `Financuy_V2` · Beranda | `/` | Sapaan, saldo terlihat, aksi Pemasukan/Pengeluaran/Transfer, dua kartu arus kas dan dock. Catat membuka `/transaksi`. Transfer menggunakan `kind=transfer`. Pemilihan Pemasukan/Pengeluaran berlangsung di formulir saat ini |
| `02_Statistik` | `/statistik` | Bulan terpilih pada Minggu/Bulan/Tahun, kartu arus kas, batang kelompok waktu, legenda dan kategori terbesar |
| `03_Riwayat_Transaksi` · Transaksi | `/riwayat` | Pencarian kosong dengan placeholder, filter Semua terpilih, grup tanggal, jenis transaksi bertanda, dan Muat transaksi lainnya. Aplikasi membuka `/detail` dari transaksi yang dipilih |
| `04_Tambah_Transaksi` | `/transaksi` | Pengeluaran terpilih, nominal, kategori/dompet/tanggal terisi, catatan dan Simpan. Pemasukan/Transfer terlihat sebagai opsi. Formulir aktif keduanya serta edit dengan `id` belum ditampilkan |
| `05_Financial_Planning` · Rencana keuangan | `/` (ringkasan), `/anggaran`, `/target`, `/kewajiban`, `/jadwal` | Ringkasan anggaran, progres target, utang/piutang dan pintasan jadwal. Belum ada satu rute produksi untuk komposisi ini. Tentukan titik masuk dan tujuan kembali sebelum implementasi |
| `06_AI_Assistant` · Asisten AI | `/asisten` | Salam, saran, percakapan, draf transaksi dengan Edit/Konfirmasi, dan composer. Istilah visual tidak mengubah cara pemrosesan lokal atau mekanisme persetujuan |
| `07_Profil` | `/profil` | Identitas, Tampilan, Kategori transaksi, PIN & Face ID, Cadangan terenkripsi, Ekspor laporan dan dock. Tujuan terkait tetap `/kategori`, `/pin`, `/cadangan`, `/csv`, `/pdf` |

Dock menunjukkan **Beranda, Dompet, +, Statistik, Profil**. Tujuan Dompet masih berfungsi di `/dompet` dan aksi tengah membuka `/transaksi`. SVG Dompet, keadaan tab Dompet terpilih, dan tujuan aksi plus kedua di kartu saldo perlu dikonfirmasi. [PrimaryNavigation produksi](https://github.com/Ramadhan797/personal-finance/blob/083f0610cf074b508603cf9d3104fe808a7e8fc0/src/components/PrimaryNavigation.tsx)

## Tujuan utama dan interaksi transaksi

| Fungsi saat ini | Rute yang diperiksa | Varian dan cakupan yang perlu diverifikasi |
| --- | --- | --- |
| Beranda | `/` | Saldo terlihat dan disembunyikan, buku terisi dan kosong, konten panjang |
| Dompet | `/dompet`, `/dompet-form` | Daftar aktif/arsip, tambah dan ubah dengan ID, saldo panjang |
| Statistik | `/statistik` | Pilihan periode, rincian lewat kategori/dompet, grafik kosong dan data nol |
| Profil | `/profil` | Preferensi Sistem/Terang/Gelap, keadaan mode lokal dan demo |
| Tambah/ubah transaksi | `/transaksi` | Pemasukan, pengeluaran, edit dengan `id`, transfer dengan `kind=transfer`, pilihan asal/tujuan, validasi dan keyboard |
| Riwayat | `/riwayat` | Filter `from`, `to`, `category`, `kind`, `wallet`. Bedakan buku kosong dan filter tanpa hasil |
| Detail transaksi | `/detail` | Detail dengan `id`, edit, konfirmasi hapus, dan ID yang tidak ditemukan |
| Kelola kategori | `/kategori`, `/kategori-form` | Daftar aktif/arsip, tambah/ubah, kategori induk dan pilihan jenis |

## Perencanaan dan agenda

| Fungsi saat ini | Rute yang diperiksa | Varian dan cakupan yang perlu diverifikasi |
| --- | --- | --- |
| Anggaran | `/anggaran`, `/anggaran-form`, `/anggaran-detail`, `/anggaran-riwayat` | Daftar/arsip, tambah/edit, penggunaan, tepat atau lewat batas, riwayat periode |
| Target tabungan dan alokasi | `/target`, `/target-form`, `/target-detail`, `/alokasi` | Tambah/edit, arsip, progres, riwayat `history=1`, tambah dan tarik dana `release=1` |
| Utang/piutang dan pembayaran | `/kewajiban`, `/kewajiban-form`, `/kewajiban-detail`, `/pembayaran` | Utang/piutang, status pokok, pembayaran/cicilan, edit pembayaran dengan `payment`, riwayat `history=1` |
| Jadwal dan langganan | `/jadwal`, `/jadwal-form`, `/jadwal-detail` | Aktif/dijeda/arsip, langganan `subscriptions=1` pada daftar, opsi pencatatan, riwayat `history=1` |
| Kalender dan jatuh tempo | `/kalender`, `/tagihan`, `/kejadian` | Tanggal terpilih, agenda kosong/terisi, antrean, tinjau/konfirmasi/lewati |

## Akses, data, dan bantuan

| Fungsi saat ini | Rute yang diperiksa | Varian dan cakupan yang perlu diverifikasi |
| --- | --- | --- |
| Pengaturan PIN | `/pin` | Siapkan, ubah, hapus, loading, kegagalan, dan status biometrik yang relevan |
| Gerbang PIN dan Face ID | Gerbang di `src/app/_layout.tsx` | Buka kunci, PIN salah, pembatasan, Face ID gagal/batal dan fallback yang tersedia |
| Buku dan dompet awal | Gerbang di `src/app/_layout.tsx` | Buka buku, coba ulang, dan penyiapan dompet pertama sebelum konten rute |
| Cadangan/pemulihan | `/cadangan` dan alur pemulihan di gerbang buku | Pilih berkas, frasa sandi, ringkasan, konfirmasi, batal, gagal, dan hasil sukses |
| Ekspor laporan | `/csv`, `/pdf` | Rentang/filter, status proses, data kosong, batal, kegagalan, dan hasil ekspor |
| Asisten lokal | `/asisten` | Kesiapan, proses/batal, permintaan ambigu, draf, tinjau, gagal, dan tersimpan |

Gerbang PIN, buka buku, penyiapan dompet pertama, dan pemulihan dapat tampil di atas tujuan yang diminta. Pemetaan desain gerbang perlu menjaga tujuan kembali yang sudah dimiliki aplikasi. [Layout produksi](https://github.com/Ramadhan797/personal-finance/blob/083f0610cf074b508603cf9d3104fe808a7e8fc0/src/app/_layout.tsx) · [Gerbang buku](https://github.com/Ramadhan797/personal-finance/blob/083f0610cf074b508603cf9d3104fe808a7e8fc0/src/state/LedgerProvider.tsx)

## Status cakupan

**33 rute produksi tercatat.** Enam keluarga SVG memiliki pasangan rute langsung. Rencana keuangan memetakan komposisi lintas rute. Belum ada ekspor layar sendiri untuk Dompet, kategori, detail transaksi, gerbang akses, atau editor dan riwayat fitur sekunder pada tabel. Keadaan interaksi seperti kosong, gagal, fokus, keyboard, dan loading belum ditunjukkan. Klaim cakupan ini hanya berlaku pada SVG yang disuplai. [Inventaris keadaan](component-inventory.md)

Rute showcase berada di app root terpisah. `/showcase/hybrid-premium` dan showcase perbandingan tidak masuk inventaris rute produksi. [Struktur showcase](../../UI_SHOWCASE.md)
