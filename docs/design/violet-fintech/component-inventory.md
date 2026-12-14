# Inventaris komponen dan keadaan

Komponen runtime di bawah adalah titik masuk untuk memeriksa dan mempertahankan perilaku saat ada pekerjaan implementasi. Komposisi visual merujuk ke 14 SVG Page 2. [Register sumber](references/README.md)

| Komponen | Keadaan pada SVG | Komponen atau jalur runtime terkait | Keadaan yang belum dirujuk |
| --- | --- | --- | --- |
| Kanvas dan header | Pengantar + judul. Sebagian layar memakai tombol kembali atau ikon kanan | `Page` pada `controls.tsx`, `ScreenSection.tsx` | Judul panjang, teks diperbesar, perilaku scroll, tujuan kontrol kanan Beranda |
| Saldo dan kartu organik | Saldo terlihat, ilustrasi koin, gradien dan tombol plus pada kartu Beranda | `index.tsx`, `HomeCards.tsx`, `GoalCard.tsx`, `BudgetCard.tsx` | Saldo tersembunyi, nol, negatif, angka panjang, serta tujuan tombol plus pada kartu |
| Navigasi cekung | Beranda, Statistik dan Profil aktif pada frame yang berbeda. Plus di tengah | `PrimaryNavigation.tsx`, `HomeIcon.tsx` | Dompet aktif, tekan, fokus, interaksi plus, area sentuh dan perilaku saat scroll/keyboard |
| Kartu aksi cepat | Pemasukan, Pengeluaran, Transfer, dengan kartu Transfer terlihat sebagian | Aksi pada `index.tsx` dan formulir `/transaksi` | Keadaan tekan/fokus, cara melihat sisa deret, keputusan tujuan Pemasukan/Pengeluaran |
| Grafik dan progres | Sparkline, batang berpasangan, legenda, satu kategori, progres anggaran dan target | `statistik.tsx`, `HomeCards.tsx`, `ProgressMeter.tsx` | Periode aktif lain, grafik tanpa data, data nol, titik terpilih, nilai rinci, ambang/kelebihan budget |
| Baris transaksi dan pengaturan | Transaksi masuk, keluar, transfer, dompet/waktu, pengaturan Profil | `TransactionRow.tsx`, `History.tsx`, `profil.tsx` | Detail, daftar kosong, pencarian tanpa hasil, judul nominal panjang, loading berikutnya, tindakan arsip |
| Segmen, filter, dan pemilih | Bulan aktif, Semua aktif, dan Pengeluaran aktif. Kategori, dompet, tanggal ditampilkan terisi | `controls.tsx`, `History.tsx`, `TransactionForm.tsx`, `AppearanceSelector.tsx` | Filter terbuka, pergantian nilai, menu, fokus, batal, reset, disabled, serta tema Sistem |
| Formulir dan CTA | Formulir pengeluaran terisi dengan Simpan transaksi | `TransactionForm.tsx`, `FinanceForm.tsx`, `controls.tsx` | Tambah pemasukan, transfer aktif, edit, keyboard, invalid, simpan sedang berjalan, gagal/sukses |
| Asisten | Kartu salam, saran, pesan, draf, Edit/Konfirmasi, dan composer | `asisten.tsx`, `AssistantInsights.tsx`, `AssistantPlanning.tsx` | Kesiapan, permintaan ambigu, proses/batal, edit draf, kegagalan, dan hasil simpan |
| Rencana keuangan | Anggaran terpakai, target berjalan, utang/piutang, dan pintasan jadwal | `PlanningSummary.tsx`, `BudgetCard.tsx`, `ProgressMeter.tsx` dan rute terkait | Rute pembuka, kosong/arsip, batas terlampaui, detail tiap fitur dan riwayat |
| PIN, buku, pemulihan dan ekspor | Pintu masuk di Profil | `PinGate.tsx`, `LedgerProvider.tsx`, `Restore.tsx`, `ReportExport.tsx` | Frame gerbang, loader, PIN/Face ID gagal, izin, pemilihan berkas, konfirmasi, pembatalan, dan hasil |

Komponen yang melibatkan mutasi data tetap memakai alur validasi serta konfirmasi yang ada. SVG membuktikan tampilan satu saat, termasuk seleksi yang tampak. Semantik, hit area, koordinasi scroll, dan transisi memerlukan kriteria tersendiri. [Pemetaan rute](screen-route-map.md) · [Kriteria penerimaan](visual-acceptance.md)
