# Progres Fase 2

## Pemulihan

PR #1 sudah digabung ke main pada 3922e21. Saat dilanjutkan, cabang feat/core-finance masih berada pada commit tersebut dengan 12 berkas terlacak yang berubah, dua penghapusan yang sudah di-stage, serta 33 berkas baru termasuk lima screenshot. Kode aplikasi, adapter, migrasi dan pengujian ditemukan di workspace. Checkpoint yang didorong sebelum perbaikan lanjutan adalah 3508edb4c1bc8af2c99dcf97e90e75a2e32a773d. Riwayat Git menyimpan inventaris lengkap melalui git show --name-status 3508edb.

## Hasil implementasi

- Onboarding menyimpan dompet dan saldo pembukaan secara atomik. Beranda menampilkan posisi seluruh dompet, arus kas, komposisi pengeluaran, dan transaksi terkini.
- Pemasukan, pengeluaran, transfer, koreksi tambah/kurang, edit, hapus dengan konfirmasi, pencarian, dan filter tanggal WIB, jenis, kategori serta dompet tersedia.
- Kategori pemasukan/pengeluaran dan subkategori mendukung ikon, warna, ganti nama, urutan, arsip dan pemulihan. Kategori juga dapat dibuat dari formulir transaksi. Dompet bisa ditambah, diubah, diarsipkan dan dipulihkan.
- SQLite v2 pada iOS dan IndexedDB pada browser memakai aturan domain bersama. Simulasi pengembangan membutuhkan pilihan eksplisit. Data di screenshot berasal dari konteks browser pengujian yang terisolasi.

## Bukti pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript strict dan ESLint | Lulus |
| node:test | 24 lulus, 0 gagal. Termasuk tes unit, SQLite berbasis berkas, serta uji regresi konflik edit |
| Penerimaan A–H | Saldo awal BCA Rp1.000.000 dengan pemasukan nol. Setelah dua pengeluaran dan satu pemasukan, transfer Rp100.000 menghasilkan BCA Rp1.175.000 dan DANA Rp100.000. Setelah edit Bensin serta hapus Makanan, saldo gabungan Rp1.290.000, pemasukan Rp350.000 dan pengeluaran Rp60.000. Riwayat Bensin tetap terbaca setelah arsip |
| Penerimaan I–K | Tutup/buka kembali berkas SQLite mempertahankan isi buku. Migrasi v1 dengan data sintetis berhasil setelah simulasi interupsi. Batas integer, relasi kategori, transfer ke dompet yang sama, pengiriman ganda, konflik revisi dan rollback transfer teruji |
| Ekspor | Web produksi dan bundel iOS Hermes berhasil. Expo Doctor lulus 20/20 |
| Browser | Lulus pada 390 × 844 dan 375 × 812 menggunakan Chromium terhadap ekspor produksi. Pengujian mencakup onboarding, CRUD transaksi, transfer, kedua jenis koreksi, pembuatan kategori dari formulir, arsip, pemulihan dompet, persistensi setelah reload, dan konflik edit antartab. Lima screenshot tersedia di [media/fase-2](media/fase-2/) |

Regresi yang ditemukan saat pemulihan adalah pengiriman ulang draf lama setelah tab lain mengubah dompet. Versi baris sekarang dikunci saat formulir dibuka dan diperiksa sebelum commit. Perbaikan tercatat pada ba030af.

## Batas verifikasi dan pekerjaan tersisa

Browser menyimpan data per origin dan profil. Menghapus data situs menghapus buku browser. Belum tersedia backup atau sinkronisasi. Snapshot seluruh buku dibaca untuk penghitungan; kapasitas riwayat besar belum diukur.

SQLite diuji melalui node:sqlite pada Linux. iOS masih memerlukan build Release bertanda tangan dan pengujian fisik untuk peluncuran pertama dalam mode pesawat, migrasi keuangan.db terisi dari v1, penulisan, tutup paksa, peluncuran ulang, dan verifikasi saldo. Pengujian VoiceOver dan ukuran teks besar juga menunggu perangkat. Fitur lanjutan tercantum di ROADMAP.md.

## Fase 3A — perhitungan analitik

Cabang feat/analytics-planning berangkat dari merge 217eab8, termasuk kebijakan checkpoint 2f3de15. Statistik membaca snapshot transaksi aktif melalui overview dan summarize. Filter kategori menggunakan ID persis, termasuk kategori arsip; anak dan induk dihitung terpisah. Rentang memakai tengah malam WIB dan minggu dimulai Senin. Empat uji analitik dan pemeriksaan tipe lulus. Integrasi layar, riwayat dan uji browser menjadi langkah berikutnya.

Checkpoint domain a215aaa sudah diverifikasi pada GitHub. Layar Statistik menyediakan enam periode, filter dompet/kategori, komposisi, tren dan riwayat terfilter. Pengujian antarmuka analitik pada ekspor produksi lulus di Chromium 390 × 844 dan 375 × 812. TypeScript, ESLint dan ekspor web lulus.

### Verifikasi akhir Fase 3A

Checkpoint layar 5280bb4 sudah tersedia di GitHub pada feat/analytics-planning. Skenario saldo pembukaan Rp1.000.000 dan transfer Rp100.000 menghasilkan saldo gabungan Rp1.250.000, pemasukan Rp350.000, pengeluaran Rp100.000 dan arus kas Rp250.000. Bensin menyumbang 50%, Makanan dan Nongkrong masing-masing 25%.

TypeScript dan ESLint lulus. Seluruh 28 tes Node/SQLite lulus; Expo Doctor lulus 20/20. Ekspor web produksi dan bundel Hermes iOS berhasil. Uji browser analitik dan regresi buku keuangan Fase 2 lulus di 390 × 844 dan 375 × 812. Empat tangkapan layar tersedia di media/fase-3a. Belum ada pengujian fisik iPhone. Skema tetap v2 dan cabang siap menjadi dasar Fase 3B.

## Fase 3B · fondasi anggaran

Cabang `feat/analytics-planning` melanjutkan 94c3583. SQLite v3 dan upgrade IndexedDB mempertahankan buku lama. Aturan bertanggal menyimpan batas tiap periode, sementara pemakaian dibaca dari transaksi. Uji Makanan 65%, Bensin 90% lalu 110%, perubahan transaksi, migrasi gagal dan pembukaan ulang SQLite lulus. Total 31 tes lulus, termasuk regresi Fase 2 dan 3A. TypeScript dan ESLint lulus. Layar pengelolaan, uji browser dan ekspor masih dalam pengerjaan.

Checkpoint domain `ce0e9375bb427de48f9d211a1ff499cd9ee30f6b` terverifikasi di GitHub. Daftar, tambah, detail dan ubah anggaran terhubung ke buku lokal, termasuk filter, ambang, arsip, ringkasan Beranda dan riwayat transaksi turunan. TypeScript, ESLint, 31 tes dan ekspor web lulus. Chromium 390 × 844 berhasil membuat, memuat ulang, mengubah, mengarsipkan dan memulihkan anggaran kategori. Layar riwayat periode dan verifikasi akhir menyusul.

### Fase 3B · riwayat periode

Workspace dan GitHub sama-sama berada pada checkpoint layar `f2085647ece5474c7e251bdf4121a990d877fed1`. Layar riwayat, pengujian browser dan sepuluh tangkapan layar sintetis sesudah checkpoint tersebut ditemukan utuh. Riwayat menampilkan batas yang berlaku saat itu, pemakaian dari buku terbaru dan tautan ke transaksi yang membentuk angka tersebut. Pembaruan ini lulus TypeScript, ESLint, 31 tes Node/SQLite, Expo Doctor 20/20 dan ekspor web. Log pengujian produksi pada kedua ukuran layar menunjukkan migrasi IndexedDB lama, penolakan edit antartab, perpanjangan, arsip dan muat ulang berhasil. Verifikasi koreksi transaksi pada periode lampau dan bundel Hermes dilanjutkan pada cabang yang sama.

Riwayat dan bukti browser tersimpan pada `bed42685c21cd48383294752d6ad50a1f2a42d6f`, terverifikasi di GitHub. Uji regresi menemukan bahwa pulih pada hari pengarsipan dapat memotong pengeluaran bulan berjalan. Perbaikan membuka kembali aturan yang sama hingga periode itu berakhir. Uji SQLite juga mengoreksi dan menghapus transaksi Februari setelah batas Maret diubah, lalu memeriksa ulang nilai Februari setelah membuka basis data. Paginasi selama 14 bulan melewati Februari 28 dan 29 hari tanpa duplikasi. Seluruh 33 tes Node/SQLite lulus.

### Verifikasi akhir Fase 3B

Perbaikan periode `4d22c2d873f51ddf48088678b8869b90ad358fc1` terverifikasi di GitHub. Uji browser akhir juga mencakup batas keseluruhan, induk, kategori khusus dan dompet yang tumpang tindih. Dasbor tetap memakai satu batas Rp1.600.000 dengan pemakaian Rp1.100.000 dan sisa Rp500.000.

| Pemeriksaan | Hasil |
| --- | --- |
| Penerimaan anggaran | Makanan memakai Rp650.000 dari Rp1.000.000, sisa Rp350.000 (65%). Bensin memakai Rp450.000 dari Rp500.000, sisa Rp50.000 (90%). Tambahan Rp100.000 menghasilkan pemakaian Rp550.000 (110%), melewati batas sebesar Rp50.000 |
| Unit, SQLite dan regresi | 33 lulus, 0 gagal. Transfer dikecualikan. Kategori khusus dan arsip, batas historis, rollback migrasi v2 → v3, buka ulang berkas, koreksi/hapus transaksi lampau, tahun kabisat dan duplikasi peringatan tercakup |
| Browser produksi | Suite buku transaksi, analitik dan anggaran lulus di Chromium 390 × 844 dan 375 × 812. Suite anggaran memigrasikan buku sintetis IndexedDB v1, menolak draf lama dari tab lain, menguji arsip/pulih, pembaruan bulan dan persistensi sesudah reload |
| Pemeriksaan proyek | TypeScript dan ESLint lulus. Expo Doctor lulus 20/20. Ekspor web produksi dan ekspor bundel bytecode Hermes iOS berhasil |
| Bukti visual | [Sepuluh tangkapan layar dengan data sintetis](media/fase-3b/), mencakup daftar, tambah, detail, ubah dan riwayat pada kedua ukuran |

Cabang `feat/analytics-planning` siap menjadi dasar 3C. Pemasangan Release di iPhone fisik, migrasi dan persistensi dalam mode pesawat, serta perilaku setelah aplikasi kembali aktif masih memerlukan pengujian perangkat. Peringatan fase ini tampil di dalam aplikasi.

## Fase 3C · checkpoint 1

Cabang `feat/analytics-planning` melanjutkan 7aa3b37. Migrasi aditif SQLite v4 dan upgrade snapshot IndexedDB v3 menyiapkan target, mutasi alokasi, kewajiban serta pembayaran. Target dan alokasi dapat disimpan melalui kedua adapter. Uji SQLite menunjukkan saldo Rp3.000.000 tetap utuh setelah alokasi Rp1.500.000, penarikan dan percobaan alokasi ganda. Migrasi gagal bergulir balik dan uji buka ulang mempertahankan buku. Sebanyak 35 tes, TypeScript dan ESLint lulus. Antarmuka tabungan serta pencatatan utang/piutang menyusul.

### Checkpoint 2 · layar tabungan

Fondasi `b043224bb931fe71ea2d9d5a7a77c49a57751637` tersedia di GitHub. Target, formulir edit, detail, alokasi, penarikan dan riwayat terhubung ke Beranda. Chromium pada ekspor produksi 390 × 844 dan 375 × 812 mencatat Rp1.500.000, memeriksa progres 30%, menarik Rp200.000, lalu memuat ulang riwayat dan memeriksa Rp1.700.000 bebas. Empat gambar sintetis disimpan di docs/media/fase-3c. Pemeriksaan tipe dan ekspor web lulus. Pencatatan pokok dan pembayaran menjadi checkpoint berikutnya.

### Checkpoint 3 · utang dan piutang

Checkpoint layar tabungan `7bf8f6ee6acfb772adf2ba202e2a9fbd00f6016b` terverifikasi di GitHub. Utang dan piutang sekarang memiliki alur catatan lama atau pencairan terkonfirmasi, cicilan, pembayaran, edit, pembatalan, arsip serta rincian jatuh tempo. Perintah pembayaran menyimpan pokok dan transaksi bunga/biaya tertaut secara atomik. Seluruh 36 tes lulus, termasuk D–I, interupsi setelah penulisan bunga, penolakan perubahan generik, dan buka ulang SQLite. TypeScript serta ESLint lulus. Validasi kedua viewport, ekspor akhir, dokumentasi dan verifikasi perangkat memiliki jalur pengujian terpisah.

### Checkpoint 4 · integrasi dan QA

Checkpoint kewajiban `c1cfbb010031cf40ff8bb998e0e8b9804d35c660` terverifikasi di GitHub. Riwayat dompet menampilkan mutasi pokok dari sumber yang sama dengan saldo. Uji transfer menemukan bahwa pemeriksaan dana bebas satu dompet belum cukup setelah dana tersisih dipindahkan. Batas alokasi kini memeriksa dompet sumber serta buku gabungan. Pengujian regresi memastikan jumlah yang sama dapat dialokasikan di tujuan sesudah cadangan asal dilepas.

| Skenario sintetis | Hasil aktual |
| --- | --- |
| A–C · target dan alokasi | Saldo Rp3.000.000, alokasi Rp1.500.000, bebas Rp1.500.000, sisa target Rp3.500.000 dan progres 30%. Penarikan Rp200.000 menghasilkan alokasi Rp1.300.000 dan bebas Rp1.700.000. Pengeluaran berikutnya dapat menimbulkan kekurangan tanpa menghapus riwayat |
| D–F · pokok utang | Catatan lama Rp1.000.000 mempertahankan saldo. Dua pembayaran Rp300.000 dan Rp200.000 menyisakan utang Rp500.000 serta saldo Rp2.500.000. Pencairan terkonfirmasi Rp1.000.000 menaikkan kas dan utang dengan jumlah sama |
| G · biaya pinjaman | Pembayaran Rp100.000 pokok dan Rp25.000 bunga mengurangi kas Rp125.000. Pengeluaran biasa serta penggunaan anggaran bertambah Rp25.000 |
| H · piutang | Penyaluran Rp750.000 dan pengembalian Rp250.000 serta Rp100.000 menghasilkan sisa piutang Rp400.000 dan penurunan kas bersih Rp400.000. Uji tambahan mencatat bunga diterima sebagai pemasukan |
| I–J · integritas dan persistensi | Koreksi tanggal memindahkan bunga antara Februari dan Maret pada analitik dan anggaran. Pembatalan mengembalikan saldo serta pokok. Penulisan terputus, draf usang, duplikat, pokok berlebih dan overflow ditolak. Migrasi SQLite v3 terisi, rollback, buka ulang berkas dan migrasi snapshot IndexedDB v2 terisi teruji |
| Pemeriksaan | 39 tes Node/SQLite lulus, 0 gagal. TypeScript, ESLint dan Expo Doctor 20/20 lulus. Ekspor web produksi dan bytecode Hermes iOS berhasil |
| Browser | Chromium pada 390 × 844 dan 375 × 812 menguji tabungan, utang, piutang, pembayaran, penolakan draf pembayaran dari tab lama, riwayat dan reload. Regresi buku transaksi, analitik dan anggaran lulus pada kedua ukuran. [12 tangkapan layar sintetis](media/fase-3c/) |

Cabang siap untuk pengembangan 3D secara terpisah. Cicilan tetap manual. Pengujian rilis pada iPhone fisik, mode pesawat, migrasi SQLite perangkat, penghentian paksa, dan aksesibilitas VoiceOver masih menunggu perangkat.

### Titik pemulihan terverifikasi di GitHub

| Checkpoint implementasi | SHA pada feat/analytics-planning |
| --- | --- |
| 1 · Penyimpanan dan alokasi | `b043224bb931fe71ea2d9d5a7a77c49a57751637` |
| 2 · Layar tabungan | `7bf8f6ee6acfb772adf2ba202e2a9fbd00f6016b` |
| 3 · Utang, piutang dan pembayaran | `c1cfbb010031cf40ff8bb998e0e8b9804d35c660` |
| 4 · Integrasi dan QA akhir | `e17135128f3c4e6f7ee1deb4c612d0082a3c65f0` |

## Fase 3D · checkpoint 1

Cabang `feat/analytics-planning` melanjutkan 70f3cf0. SQLite v5 dan IndexedDB v4 menambahkan jadwal, revisi dan kejadian. Domain menghitung tanggal dari acuan WIB, membatasi satu proses pada 16 kejadian dan menyimpan tautan ke buku secara atomik. Seluruh 43 tes Node/SQLite lulus, termasuk tanggal 31, tahun kabisat, batas akhir, penutupan aplikasi, rollback migrasi v4 terisi, interupsi penulisan serta buka ulang. Layar dan pemicu foreground menyusul.

### Checkpoint 2 · jadwal dan langganan

Mesin kejadian `e08a5cbe6709d9f03b2d8c97236c50a661c237e1` (rujuk commit e08a5cb) tersedia di GitHub. Beranda, daftar jadwal/langganan, formulir, riwayat dan konfirmasi memakai buku lokal. Pengujian Chromium pada 390 × 844 dan 375 × 812 mencatat langganan Rp54.000 tepat sekali, memuat ulang buku, serta mengonfirmasi pengingat dengan nominal aktual Rp345.000. TypeScript, ESLint dan ekspor web produksi lulus. Kalender, tinjauan cicilan dan QA integrasi dilanjutkan.

### Checkpoint 3 · kalender dan cicilan

Checkpoint antarmuka `5c4466442a8256333a13b615b329c59589677f49` tersedia di GitHub. Kalender bulanan WIB menyatukan kejadian dan jatuh tempo kewajiban, termasuk detail harian dan akses ke buku. Pembayaran terjadwal memakai perintah pembayaran Fase 3C. Cicilan Rp300.000 ditambah bunga Rp25.000 menyisakan utang Rp700.000 dan saldo Rp2.675.000; anggaran terpakai Rp25.000. Pembayaran berlebih memerlukan tinjauan. Seluruh 45 tes lulus. Chromium produksi pada 390 × 844 dan 375 × 812 memeriksa kalender Februari kabisat, konfirmasi cicilan dari dua tab dan saldo setelah pembukaan ulang. Audit skala buku dan regresi akhir menyusul.

### Checkpoint 4 · audit dan hasil akhir Fase 3

Cabang `feat/analytics-planning` berangkat dari checkpoint 3C `70f3cf0c2626cfd15ecc39dd5ccb4dc28a2163ab`. Checkpoint kalender dan cicilan `fc1a7e1d1b6851825fa42fe72697e79a45c14854` sudah tersedia di GitHub. Audit akhir menambahkan jumlah tunggakan yang belum diproses, urutan deterministik saat tanggal bertepatan, dan pemuatan riwayat per 20 baris.

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript, ESLint dan Expo Doctor | Lulus. Expo Doctor 20/20 |
| Node dan SQLite | 46/46 lulus, termasuk 39 regresi sebelumnya serta skenario jadwal A–K. Migrasi v4 terisi, rollback migrasi, rollback pencatatan dan buka ulang berkas SQLite lulus |
| Kejadian bulanan | Langganan Rp54.000 tercatat sekali di dompet, pengeluaran dan anggaran. Pengingat Rp350.000 menunggu konfirmasi. Gaji Rp5.000.000 tercatat sekali |
| Cicilan | Utang Rp1.000.000 dengan saldo Rp3.000.000. Sesudah pembayaran pokok Rp300.000 dan bunga Rp25.000, utang Rp700.000, saldo Rp2.675.000 dan pemakaian anggaran Rp25.000. Pembayaran berlebih tertahan untuk ditinjau |
| Kalender dan tunggakan | Akhir bulan, 29 Februari, perubahan tahun, tanggal akhir, jeda/arsip, perubahan jam, transaksi masa depan, riwayat revisi, pembatalan dan pengulangan proses diperiksa |
| Chromium produksi | Kelima rangkaian buku keuangan, analitik, anggaran, perencanaan dan jadwal lulus pada 390 × 844 serta 375 × 812. Migrasi IndexedDB v2 dan v3 terisi ke v4 lulus. Dua tab mencoba mengonfirmasi cicilan yang sama dan membuka langganan otomatis pada tanggal jatuh tempo. Setelah dimuat ulang kedua tab menunjukkan saldo yang sama dan satu pencatatan langganan untuk tanggal tersebut |
| Ekspor | Ekspor web produksi dan bundel Hermes iOS berhasil di Linux. [18 tangkapan layar dari buku sintetis](media/fase-3d) |

Pengukuran Node/SQLite dalam memori memakai 10.000 transaksi dan 100 jadwal sintetis. Median lima putaran di lingkungan Linux ini adalah 50,2 ms untuk membaca buku, 12,5 ms untuk menghitung ringkasan, 0,4 ms untuk kalender bulanan dan 239,4 ms untuk memproses serta menyimpan 16 kejadian otomatis. Perintah reproduksi tersedia di README. Pengukuran belum mencakup latensi penyimpanan fisik iPhone atau biaya menggambar layar.

Fase 3 tersedia untuk peninjauan. Pemeriksaan yang masih terbuka mencakup pemasangan Release, migrasi SQLite melalui expo-sqlite di iPhone, tutup paksa saat penulisan, perubahan waktu, buka ulang dalam mode pesawat dan VoiceOver. Pengingat Fase 3D tampil di dalam aplikasi. Notifikasi sistem iOS memerlukan evaluasi serta pengujian perangkat tersendiri.

### Pemulihan dari GitHub

| Checkpoint Fase 3D | Commit terverifikasi |
| --- | --- |
| 1 · Migrasi, aturan tanggal dan penyimpanan atomik | `e08a5cbe6709d9f03b2d8c97236c50a661c237e1` |
| 2 · Pengelolaan jadwal, langganan dan konfirmasi | `5c4466442a8256333a13b615b329c59589677f49` |
| 3 · Kalender, pengingat dan cicilan | `fc1a7e1d1b6851825fa42fe72697e79a45c14854` |
| 4 · Integrasi, regresi, pengukuran dan bukti visual | `b3246ba07c6ae495aae2d0013da19158c4eeb612` |

[PR Fase 3 dari feat/analytics-planning ke main](https://github.com/Ramadhan797/personal-finance/pull/3)

## Fase 4A.1 · dasar PIN

PR #3 sudah digabung ke `main` pada `3770df7ab4296e3f208910f66d21e5019b4dcd7f`, dengan checkpoint Fase 3 `31ff8e8c17e1afb63beca31cd4da8bbe3ac3e51a`. Cabang `feat/security-backup` dimulai dari commit penggabungan itu.

Layanan PIN versi 1 memakai PBKDF2-HMAC-SHA-256 dengan 600.000 iterasi, salt acak 16 byte per aktivasi/perubahan dan pemeriksa 32 byte. Pada iOS, CommonCrypto melakukan derivasi dan Expo SecureStore menyimpan pemeriksa serta status percobaan di Keychain dengan akses saat perangkat terbuka dan terikat perangkat. Penanda aktivasi tersimpan terpisah dari buku keuangan. Upaya verifikasi dicatat sebelum derivasi, termasuk untuk perubahan dan penonaktifan PIN. Enam tes layanan lulus untuk validasi, rotasi salt, kredensial rusak/hilang, jeda persisten, penonaktifan terautentikasi dan operasi yang terputus. Expo autolinking menghasilkan referensi `PinKdfModule` untuk target iOS. Pengujian Keychain dan CommonCrypto pada perangkat fisik masih diperlukan.

### Gerbang akar, pemulihan dan hasil akhir 4A.1

Fondasi PIN tersimpan di GitHub pada `caf9ab3d044cc6233609f3358c0b28ce107fdb20`. Gerbang akar menunda pemasangan LedgerProvider dan seluruh Stack sampai status PIN berhasil dibaca dan autentikasi yang diperlukan selesai. Sesi hanya berada di memori. Profil memuat aktivasi dengan konfirmasi, ubah PIN dan penonaktifan terautentikasi. Jika PIN terlupa, buku yang terkunci tidak memiliki alur reset. Panduan dan batas perlindungan tercatat di README dan [pengujian iPhone](BUILD_IOS.md).

- 6/6 tes PIN dan seluruh 52/52 tes Node/SQLite lulus. TypeScript dan ESLint lulus. Expo Doctor lulus 20/20.
- Satu alur Chromium produksi khusus PIN lulus pada 390 × 844. Uji memeriksa konfirmasi, perubahan, penonaktifan, penolakan PIN lama, dan pembukaan kembali proses Chromium dengan profil yang sama saat blokir 60 detik masih berlaku. Lima tautan langsung memiliki nol pembukaan IndexedDB keuangan sebelum autentikasi. Setelah penonaktifan, saldo contoh Rp321.000 tetap sama.
- Pemeriksa hasil Web Crypto cocok dengan derivasi PBKDF2 independen. Simulasi kredensial hilang atau rusak tetap memblokir akses. Adapter browser berlabel khusus pengujian. Ekspor web dan bundel Hermes iOS berhasil. Tidak ada pemasangan dependensi atau migrasi data keuangan pada fase ini.
- Pemeriksaan Keychain, kompilasi CommonCrypto, latensi derivasi dan pengujian tautan langsung di iPhone fisik masih menunggu build native. SQLite buku tetap v5 dan IndexedDB buku tetap v4.

## Fase 4A.2 · Face ID dan kunci sesi

Cabang `feat/security-backup` melanjutkan `f1b5196aa4b3ed262777cd5634393b37757e76ef`. Pengaktifan Face ID memerlukan PIN saat ini dan pembacaan bukti Keychain yang dilindungi pendaftaran biometrik saat ini. Bukti terikat ke kredensial PIN. Pemeriksaan biometrik dilakukan atas tindakan pengguna, memeriksa blokir PIN sebelum dan sesudah pembuktian, serta tetap menyediakan PIN saat gagal. Preferensi iOS tersimpan di SecureStore. Sesi hanya di memori.

Gerbang akar menutup konten ketika tidak aktif. Setelah kembali, gerbang memeriksa interval segera/1/5/15 menit dan menolak hasil autentikasi dari sesi yang telah ditinggalkan. UIKit menutup jendela saat transisi dan menunggu konfirmasi tampilan aktif sebelum melepas penutup. Kunci manual tersedia di pengaturan PIN. Draf yang belum tersimpan dapat hilang ketika rute dilepas. Skema buku tetap SQLite v5 dan IndexedDB v4.

Delapan tes Node terarah lulus, termasuk regresi PIN, kegagalan biometrik simulasi, blokir dan batas interval. TypeScript, ESLint dan ekspor web lulus. Chromium produksi pada 390 × 844 lulus untuk lima tautan langsung, buka ulang saat diblokir, kunci manual, simulasi visibilitas latar belakang, kembali sebelum tenggat dan kunci setelah tenggat. Kompilasi native, izin Face ID, perubahan pendaftaran wajah, durasi tidur perangkat dan snapshot pemilih aplikasi perlu diverifikasi di iPhone. [Langkah uji perangkat](BUILD_IOS.md)

## Fase 4B.1 · Format cadangan lokal

Cabang `feat/security-backup` melanjutkan `ab63c7dd228347266ca8d4becf426961416200c9`. Cadangan membaca satu snapshot buku dan memakai daftar kolom persisten yang sama dengan repositori. Format portabel v1 menggunakan AES-256-GCM dengan metadata terautentikasi, frasa sandi terpisah, PBKDF2-HMAC-SHA-256 (600.000 iterasi), salt acak 16 byte dan nonce acak 12 byte. Setiap ekspor buku yang dilindungi membutuhkan verifikasi PIN baru. Enam uji terarah untuk cadangan/otorisasi serta tujuh uji regresi PIN dan Face ID simulasi lulus. Uji SQLite dengan penulis bersamaan memastikan revisi buku dan saldo berasal dari snapshot yang sama.

### Penyerahan dan verifikasi ekspor

Checkpoint format dan otorisasi `8b6ed18c82dd7e49dc352837066910c882ac580a` tersedia di GitHub. Layar Profil → Cadangan terenkripsi menawarkan konfirmasi frasa dan ekspor. Native memakai CommonCrypto/CryptoKit dan lembar berbagi iOS. Browser memakai Web Crypto dan unduhan Blob. Berpindah layar, mengunci aplikasi atau menekan Batalkan menghentikan penyerahan yang masih berlangsung. Direktori sementara native hanya menerima hasil enkripsi.

TypeScript dan ESLint lulus. Seluruh 13 tes Node/SQLite terarah lulus, termasuk kelengkapan kolom dan relasi, arsip, satu revisi saat penulis lain aktif, dekripsi independen, sandi salah, manipulasi header/ciphertext/tag, keunikan salt/nonce, autentikasi dan interupsi. Chromium produksi (390 × 844) menolak PIN salah, menyerahkan satu unduhan setelah PIN benar dan mempertahankan saldo sintetis Rp123.000 dalam hasil dekripsi Python. Penguncian saat KDF berjalan mencegah unduhan berikutnya. Ekspor web dan bundel Hermes iOS berhasil di Linux. Kompilasi native, ekspor ke File dan pembersihan setelah penghentian paksa masih perlu diuji pada iPhone fisik. Skema buku tetap SQLite v5/IndexedDB v4.

## Fase 4B.2 · Pemeriksaan dan penggantian buku

Cabang `feat/security-backup` berangkat dari `b067f778340fdb2c3e66fa8c7068f0b65e3c4d1e`. Pembaca memeriksa batas 16 MiB, identitas format v1, parameter KDF tetap, skema, tag GCM dan isi 13 koleksi sebelum penggantian. Penulisan membandingkan revisi tujuan dan salinan pengaman dengan buku yang masih aktif. Empat tes terarah Node/SQLite lulus untuk putaran enkripsi–pemulihan, hubungan historis, pengulangan scheduler, data rusak, revisi lama, pengaman serta rollback setelah interupsi.

### Pemulihan melalui File dan browser

Checkpoint mesin pemulihan `b5147eeb5ced6b4cb28df2f8fc46c4a3f851564f` terverifikasi di GitHub. Profil dan layar dompet pertama kini menyediakan pemilih .kpc, pratinjau tanggal WIB, jumlah rekaman per koleksi dan ringkasan saldo. Penggantian memerlukan persetujuan, PIN tujuan saat aktif, serta salinan terenkripsi yang berhasil dibuka dan cocok dengan seluruh buku tujuan jika berisi data. Cadangan pengaman dibuat melalui alur ekspor yang sudah ada. Reservasi penulisan berlaku selama peninjauan. Penguncian atau pembatalan sebelum komit membatalkan pemulihan.

TypeScript, ESLint, ekspor web produksi dan 4/4 tes Node/SQLite terarah lulus. Chromium pada 390 × 844 menguji dua buku sintetis: pembatalan melepas reservasi, cadangan pengaman yang salah dan PIN salah mempertahankan buku tujuan, tab lain tidak memperoleh kunci tulis, dan abort IndexedDB setelah put mempertahankan data. Sesudah komit dan muat ulang, PIN tujuan membuka buku sumber dengan saldo Rp350.000. Pemulihan pada instalasi kosong juga lulus. Skema tetap SQLite v5 dan IndexedDB v4. Pemilihan berkas melalui penyedia File iOS, interupsi saat perangkat terkunci, serta kompilasi dan operasi native masih perlu diverifikasi di iPhone fisik.

## Fase 4C.1 · Ekspor laporan CSV

Cabang `feat/security-backup` melanjutkan `838ded5fca0fb79cc5f3670b82676e391e5b8d13`. **Profil → Ekspor laporan CSV** menyediakan tujuh berkas terpisah dengan kepala kolom Indonesia, UTF-8 BOM, dan perlindungan formula pada teks. Laporan transaksi memakai rentang WIB dan filter dompet atau kategori. Ringkasan dompet, target tabungan, utang dan piutang mencerminkan posisi saat ekspor. Anggaran memakai periode berjalan dan jadwal menyajikan nominal terencana. Semua laporan membaca satu snapshot buku. PIN diverifikasi ulang jika aktif dan layar memperingatkan bahwa CSV tidak terenkripsi. Ekspor iOS memakai lembar berbagi dengan berkas sementara berproteksi sistem.

Empat tes Node terarah, TypeScript, ESLint dan ekspor web produksi lulus. Chromium 390 × 844 menolak PIN salah, mengunduh tepat satu CSV dengan PIN benar, dan memeriksa BOM serta saldo sintetis Rp123.000 dari byte berkas. Penguncian saat derivasi PIN mencegah unduhan berikutnya, termasuk setelah verifikasi tertunda dilepas. Expo Doctor menyelesaikan 18 dari 20 pemeriksaan. Layanan skema Expo dan metadata React Native Directory gagal diakses. SQLite v5 dan IndexedDB v4 tetap berlaku. Lembar berbagi, simpan ke File dan pembersihan berkas sementara masih perlu diuji di iPhone fisik.

## Fase 4C.2 · Laporan keuangan PDF

Cabang `feat/security-backup` melanjutkan `003bf0a978f26c99701cca63ee4491a3597330ea`. **Profil → Ekspor laporan PDF** membuat PDF A4 dari satu snapshot buku dengan DM Sans, tanggal WIB, Rupiah, kepala tabel berulang dan nomor halaman. Rentang tanggal berlaku pada aktivitas dan komposisi pengeluaran. Saldo dompet, tabungan, utang dan piutang menampilkan posisi saat ekspor. Anggaran menampilkan kinerja periode berjalannya sendiri. Proyeksi memuat kejadian mendatang berikutnya untuk setiap jadwal aktif. Pilihan rincian transaksi menyertakan transfer dan pokok secara terpisah dari total pemasukan dan pengeluaran. DM Sans menampilkan karakter yang didukung font dan mengganti glif yang tidak tersedia, seperti sebagian emoji, dengan tanda tanya.

Tiga tes PDF dan empat tes regresi CSV terarah lulus. TypeScript, ESLint, serta ekspor web produksi lulus. Pada Chromium 390 × 844, PIN salah dan penguncian saat verifikasi mencegah unduhan. PIN benar menghasilkan PDF yang berhasil dibaca oleh pdftotext, dengan nama dompet beraksen, saldo contoh Rp123.000 dan nomor halaman. Uji unduhan CSV juga lulus. Expo Doctor menyelesaikan 18/20 pemeriksaan karena layanan skema Expo dan React Native Directory tidak dapat diakses. Skema tetap SQLite v5 dan IndexedDB v4. Kompilasi native, pembuatan PDF tanpa jaringan, lembar berbagi dan pembersihan berkas sementara masih perlu diuji di iPhone fisik.

Checkpoint implementasi `76f2ab78ecb28876e29e0cdbb651bb89f357e63c` terverifikasi di GitHub. Ekspor bundel Hermes iOS dari sumber final lulus di Linux.

## Fase 4D · Perbaikan hasil audit

Audit cabang `feat/security-backup` dimulai pada `304706c83ef840262cddf4dd4d982d54575646e8` terhadap `main` pada `3770df7ab4296e3f208910f66d21e5019b4dcd7f`. Ekspor kini memeriksa ukuran akhir berkas sebelum penyerahan. Pemulihan memeriksa hari WIB dan identitas aturan/peringatan anggaran serta tanggal entri bunga. Buku kosong yang telah dipulihkan dapat diganti kembali dari onboarding. Kategori yang diedit tetap memerlukan pengaman. Tes terarah backup dan restore lulus, termasuk batas tepat 16 MiB dan satu byte di atasnya.

### QA akhir Fase 4

Checkpoint perbaikan terverifikasi di GitHub pada `72b199652ec36bdcdb6e228d03b4645d0d435f4e`. Temuan sedang yang diperbaiki mencakup ketidaksesuaian batas ukuran ekspor/impor dan penerimaan aturan anggaran atau tanggal bunga yang tidak konsisten. Temuan rendah yang diperbaiki adalah hambatan pemulihan berikutnya pada buku kosong yang revisinya sudah meningkat.

- Suite penuh dijalankan sekali. Seluruh 73 tes Node/SQLite lulus, dengan nol tes dilewati. Cakupan mencakup derivasi PIN, pembatasan percobaan persisten, kegagalan biometrik simulasi, nonce, tag, metadata, kredensial yang dikecualikan, penolakan snapshot cacat, rollback dan pemrosesan jadwal tanpa duplikasi.
- Lima regresi Chromium produksi lulus untuk PIN dan delapan tautan langsung, unduhan .kpc dan dekripsi independen, pemulihan termasuk pengaman dan konflik antartab, serta unduhan CSV dan PDF dengan PIN dan penguncian saat ekspor.
- TypeScript, ESLint, ekspor web dan bundel Hermes iOS lulus. Percobaan ulang tunggal Expo Doctor menghasilkan 18/20. Koneksi skema Expo ditolak dan layanan metadata React Native Directory gagal memberikan respons yang diharapkan.
- Risiko sedang tersisa jika pihak lain mendapatkan salinan buku SQLite. Uji Linux dapat membaca nama dan saldo sintetis tanpa kunci basis data. Batas bukti audit dan uji iPhone yang masih terbuka tercatat pada [penyimpanan](BACKUP.md) dan [pengujian native](BUILD_IOS.md).

## Fase 5A.1 · Fondasi provider lokal

PR #4 dengan kepala `49c3871fae9faa7332b5721f32572d6532c2aa48` telah digabung. Cabang `feat/local-ai` dimulai dari `origin/main` pada `8f344efbcadd607fad6d7ae6c45fc9e36e9773a6`. Gerbang PIN menyediakan provider hanya untuk sesi buku yang terbuka. Hasil tertunda dibatalkan saat sesi berakhir atau permintaan dibatalkan. Aturan lokal menghasilkan usulan Rupiah untuk ditinjau dan dikonfirmasi. Provider tidak melakukan penulisan buku atau permintaan jaringan. SQLite v5 dan IndexedDB v4 dipertahankan.

Tiga tes provider, TypeScript, ESLint, ekspor web serta regresi Chromium PIN dengan delapan tautan langsung lulus. Autolinking Expo mengenali modul pemeriksa kemampuan iOS. Expo Doctor mencapai 18/20 karena dua pemeriksaan metadata eksternal gagal. Kompilasi dan status aktual Foundation Models belum diuji di iPhone. Belum ada inferensi atau pengunduhan bobot model. [Evaluasi perangkat, bahasa, lisensi dan memori](LOCAL_ASSISTANT.md)

## Fase 5A.2 · Inferensi Apple di perangkat

Cabang `feat/local-ai` melanjutkan `7cf3b569e990ee6ee7e8e5ff975bc85e4621e958`. Modul Expo yang sama kini dapat membuat satu sesi generasi terstruktur dengan model sistem lokal setelah memeriksa kemampuan perangkat dan id-ID. Provider memvalidasi usulan terhadap teks asli, menandai sumber AI atau aturan, dan membatalkan permintaan ketika sesi buku berakhir. Usulan tetap berada di memori untuk peninjauan. SQLite v5 dan IndexedDB v4 dipertahankan.

Tujuh tes provider lulus menggunakan adaptor native tiruan. Cakupan meliputi keluaran valid dan cacat, ID tambahan, nominal ambigu, bahasa/perangkat yang tidak didukung, kegagalan inferensi serta pembatalan dengan respons terlambat. TypeScript, ESLint, autolinking Expo Apple, ekspor web dan bundel Hermes iOS lulus. Expo Doctor mencapai 18/20 karena layanan skema Expo dan metadata React Native Directory tidak dapat diakses. Kompilasi makro Swift, hasil inferensi nyata berbahasa Indonesia, pembatalan saat perangkat terkunci, latensi dan penggunaan memori belum terverifikasi pada iPhone. [Kebijakan provider dan pengujian perangkat](LOCAL_ASSISTANT.md)

## Fase 5B.1 · Parser transaksi Indonesia

Cabang `feat/local-ai` melanjutkan `c6c5af1114558fc4d7af5297a22a97864234fbe8`. Parser mengenali nominal Rupiah sehari-hari, pemasukan, pengeluaran, transfer dan tanggal WIB. Dompet dan kategori aktif diambil dari snapshot baca-saja buku terotorisasi yang diberikan pemanggil. AI menerima teks saja. Nominal AI diverifikasi dengan parser deterministik. ID serta tanggal berasal dari parser dan setiap draf tetap memerlukan konfirmasi. Jalur ini mempertahankan pembatalan sesi, SQLite v5 dan IndexedDB v4.

Tiga belas tes terarah parser/provider, TypeScript dan ESLint lulus. Cakupan meliputi negasi, rencana, banyak nominal, mata uang asing, tanggal invalid, subkategori ganda, dompet arsip, transfer dan pembatalan dengan generasi tiruan. Ekspor web lulus. Expo Doctor mencapai 18/20 karena dua layanan metadata eksternal terhalang. Validasi skema model transfer pada iPhone masih menunggu kompilasi dan pengujian native. [Bentuk masukan yang didukung](LOCAL_ASSISTANT.md)

## Fase 5B.2 · Konfirmasi transaksi asisten

Cabang `feat/local-ai` melanjutkan `7135fc3ccc6b5d408118c2c828998cb2f4db9425`. Jalur konfirmasi meneruskan revisi draf dan sinyal sesi ke perintah serta transaksi penyimpanan yang sudah ada. Tes SQLite memverifikasi penolakan sesi lama, rollback saat sesi berakhir sebelum komit, dan penolakan ID draf yang telah tersimpan.

Checkpoint perlindungan konfirmasi `d315ef219b19b243f3a53dde3be46cd85b75f8cd` terverifikasi di GitHub. Beranda kini membuka layar Asisten lokal. Pengguna dapat memakai contoh, membatalkan permintaan, mengedit draf, dan mengonfirmasi setelah seluruh bidang wajib valid. Draf dan percakapan berada di memori sesi. Tanggal tanpa waktu disimpan pada pukul 00.00 WIB. Draf dengan revisi lama perlu dibuat ulang.

TypeScript, ESLint, ekspor web dan 14 tes terarah lulus. Chromium produksi 390 × 844 menguji draf ambigu, pembuangan draf, edit, pengeluaran, pemasukan, transfer, klik konfirmasi ganda, konflik revisi antartab dan penguncian sewaktu IndexedDB menulis. Penguncian membatalkan transaksi yang belum dikomit dan membersihkan percakapan. Tes provider tiruan mencakup pembatalan generasi yang masih berjalan. Expo Doctor menyelesaikan 18/20 pemeriksaan karena dua layanan metadata eksternal tidak dapat diakses. Inferensi dan penguncian aktual pada iPhone masih memerlukan pengujian native. [Tangkapan layar draf sintetis](media/fase-5b2/asisten.png)

## Fase 5C.1 · Jawaban keuangan lokal

Cabang `feat/local-ai` melanjutkan `7d752d361114092d18fe319db29070f9aa3f0934`. Layanan baca-saja menjawab pertanyaan Indonesia dari snapshot terotorisasi menggunakan perhitungan buku dan kalender yang sama dengan layar keuangan. Empat tes terarah mencakup WIB, transfer, kategori arsip, posisi pokok dan pembatalan sesi.

Checkpoint perhitungan `5052d2d784fb97be810eb9599d94936372c5773d` sudah diverifikasi di GitHub. Mode tanya menampilkan kartu, periode WIB, cakupan, sumber dan rincian tanpa menyediakan aksi penyimpanan. Chromium produksi 390 × 844 memverifikasi pengeluaran Rp25.000, filter kategori/dompet, saldo Rp975.000, klarifikasi, proyeksi kosong dan pembersihan setelah kunci. Snapshot IndexedDB tetap sama sebelum dan sesudah mode tanya. Seluruh 18 tes terarah, TypeScript, ESLint dan ekspor web lulus. Expo Doctor mencapai 18/20 karena dua layanan metadata tidak dapat diakses. Pengujian perangkat fisik belum dilakukan. [Contoh sintaks dan arti angka](LOCAL_ASSISTANT.md)

## Fase 5C.2 · Mesin simulasi perencanaan lokal

Cabang `feat/local-ai` melanjutkan checkpoint `16ff44a1f55841c3902c2fbec8809a5f2db6bc52`. Tujuh skenario membaca snapshot buku dan tanggal WIB. Dana bebas memakai saldo setelah alokasi. Proyeksi menelusuri identitas kejadian terjadwal dan mengurangi cicilan dari sisa pokok yang jatuh tempo. Antrean lampau yang belum diproses dan kejadian yang perlu ditinjau menghentikan proyeksi untuk menghindari angka yang menyesatkan.

Delapan tes perencanaan sintetis lulus, meliputi kekurangan dana, pemasukan nol, anggaran bertumpang tindih, utang terlambat, identitas cicilan, batas tanggal kabisat, masukan tidak valid, batas rupiah aman dan pembatalan sesi. Integrasi layar dan uji Chromium menjadi checkpoint berikutnya.

Checkpoint perhitungan `a96567248536cfaac9313ffa02c7ec2227cf6c48` terverifikasi di GitHub. Asisten kini menyediakan tujuh skenario dengan input yang dapat diubah, horizon dan asumsi perhitungan. Hasil dibuang ketika input berubah, revisi buku berubah atau sesi terkunci. SQLite v5 dan IndexedDB v4 dipertahankan.

Seluruh 26 tes terarah asisten lulus, termasuk delapan tes simulasi. TypeScript, ESLint dan ekspor web produksi lulus. Chromium 390 × 844 memverifikasi simulasi luring melalui Beranda, dari harga Rp1.250.000 dengan kekurangan Rp250.000 menjadi harga Rp350.000 dengan sisa Rp650.000. Hasil dan input dibersihkan setelah kunci dan buku IndexedDB identik sebelum dan sesudah simulasi. Percobaan masuk langsung melalui URL asisten dan membuka kembali sesi luring tidak konsisten ketika menunggu navigasi. Uji luring yang lulus memakai alur Beranda yang sudah dimuat. Expo Doctor mencapai 18/20 karena pemeriksaan skema Expo dan metadata React Native Directory gagal mengakses layanan eksternal. Perangkat iPhone fisik belum diuji. [Rumus dan asumsi simulasi](LOCAL_ASSISTANT.md)

## Fase 5D · Audit dan QA asisten lokal

Audit pada `feat/local-ai` dimulai dari `7d12530543f10110e55af46129dde253b6a49253`. Uji Chromium mereproduksi perpindahan URL /asisten ke / setelah membuka kunci saat luring. Navigator kini mempertahankan tujuan, sedangkan PinGate tetap melepas layar, provider dan buku saat terkunci. Uji produksi dari tautan langsung memeriksa URL /asisten sesudah buka kunci, input kosong, dan snapshot identik. Regresi PIN sembilan rute memeriksa bahwa IndexedDB belum dibuka sebelum otorisasi. Kedua alur lulus.

Checkpoint navigasi `a0db29f07824673be2828811de2097497dd63262` terverifikasi di GitHub. Audit menemukan bahwa “,5 juta” terbaca Rp5.000.000, “RM 50” terbaca Rupiah, dan beberapa negasi menghasilkan draf. Parser kini membiarkan nominal tersebut kosong. Jawaban tagihan kini menggunakan komitmen simulasi yang sama agar sisa pokok dan bunga terpisah saat difilter. Filter tabungan memakai asal dompet alokasi, dan permintaan ambigu meminta klarifikasi. Perhitungan saldo akhir dengan arus masuk dan keluar besar yang saling menutup hanya memeriksa jumlah yang diperlukan skenario. TypeScript dan 22 tes terarah parser, insight serta simulasi lulus.

Checkpoint akurasi `6ee9e5e85b1acb4f24b58047d256d0296128a154` terverifikasi di GitHub. Pengujian navigasi yang lebih luas menemukan bahwa pemulihan penuh tetap berada di Profil sesudah buku diganti. Penyelesaian restore kini meminta navigator membuka Beranda secara eksplisit setelah transaksi penggantian berhasil. Uji Chromium pemulihan berisi data sintetis lulus, termasuk pembatalan, rollback, penggantian, buka ulang dan onboarding.

### QA akhir dan benchmark Fase 5

Checkpoint pemulihan `57ec937bb817f210f390e3f1425523f2dddb8170` terverifikasi di GitHub. Basis pembanding audit adalah `origin/main` pada `8f344efbcadd607fad6d7ae6c45fc9e36e9773a6`. Suite otomatis lengkap dijalankan sekali dan lulus 103/103, tanpa tes dilewati. Setelah perbaikan navigasi pemulihan, TypeScript, ESLint, ekspor web produksi, ekspor bytecode Hermes iOS serta lima alur Chromium produksi lulus. Cakupan browser meliputi PIN, konfirmasi asisten, pertanyaan, simulasi, dan pemulihan. Autolinking Apple mengenali AssistantCapabilityModule.

Dua buku sintetis berisi 1.000 dan 10.000 transaksi tetap identik setelah benchmark. Pada 10.000 transaksi, median Linux adalah 0,060 ms untuk parser, 5,639 ms untuk pertanyaan pengeluaran dan 43,458 ms untuk tujuh simulasi berurutan. [Metode, median dan P95](LOCAL_ASSISTANT.md)

Expo Doctor dicoba sekali pada audit ini. Hasilnya 17/20. Koneksi skema Expo ditolak, respons React Native Directory gagal, dan tujuh versi terkunci berbeda dari rekomendasi SDK (expo, expo-file-system, expo-router, expo-secure-store, expo-status-bar, react-native, react-native-screens). Manifest dan lockfile sama dengan main. Evaluasi pembaruan dependensi dan verifikasi release pada iPhone masih terbuka. Uji luring browser dilakukan setelah aset asisten termuat. [Pengujian perangkat](BUILD_IOS.md)

## Fase 6A.0B · Penyelarasan dependensi Expo SDK 58

Cabang `feat/ios-polish` dimulai dari merge PR #5, `e96e9719b83e56ccb9436302775a8dab7007beca`. Checkpoint dependensi `6f0d6e38431406ff367f7932e7308b382b6dea6e` terverifikasi di GitHub. Manifest, lockfile npm tunggal, dan versi terpasang cocok untuk tujuh target yang telah diaudit: Expo 58.1.2, FileSystem 58.0.17, Router 58.0.35, SecureStore 58.0.4, StatusBar 58.0.6, React Native 0.88.2, dan Screens 4.31.0. Pembaruan transitif mencakup Expo CLI 58.1.24, Metro Config 58.0.26, Babel preset Expo 58.0.29, perangkat build React Native 0.88.2 dan patch pendukung hasil resolusi npm. Dua lokasi paket lama dihapus dan lima lokasi baru muncul, termasuk pemindahan Metro Config dan Babel preset ke akar `node_modules`.

Pemeriksaan `expo install --check` lulus. Expo Doctor tetap 18/20 setelah satu percobaan ulang. Pemeriksaan versi paket lulus, sedangkan API skema Expo menolak koneksi dan React Native Directory gagal memberikan metadata. Autolinking Apple menemukan PinKdfModule, AssistantCapabilityModule, ExpoSecureStore, ExpoFileSystem dan ExpoSQLite. TypeScript, ESLint dan 20 tes terarah Node/SQLite lulus.

Ekspor web produksi dan bundel bytecode Hermes iOS lulus. Lima regresi Chromium produksi lulus untuk PIN, cadangan, pemulihan, konfirmasi draf asisten, serta buka ulang tautan `/asisten` saat luring sesudah aset dimuat. Pengujian luring memverifikasi alamat tujuan dan kesamaan snapshot buku. Perubahan implementasi terbatas pada manifest dan lockfile. Build Release Xcode, Keychain dan berkas native atas data lama, transisi native stack, serta inferensi Foundation Models di iPhone fisik masih perlu diuji. [Matriks versi SDK](https://unpkg.com/expo@58.1.2/bundledNativeModules.json)

## Fase 6A.1 · Fondasi Liquid Glass

Cabang `feat/ios-polish` berangkat dari `88bd7c31ecf8402d703e89fbbab50404d146cb63`. Expo SDK 58 mengunci `expo-glass-effect` pada 58.0.6. `GlassContainer`, `GlassSurface` dan `GlassButton` memakai token jarak, radius, bayangan dan warna bilah dari palet proyek. Penerapan pertama hanya di bilah navigasi Beranda, dengan posisi mengikuti safe area dan target sentuh minimal 44 × 44. Tipografi Syne dan DM Sans tetap mengikuti tema aplikasi.

Permukaan solid menjadi tampilan awal dan fallback di web, iOS yang tidak mendukung kedua API, serta saat Reduce Transparency atau Reduce Motion aktif. Preferensi iOS dipantau saat tampilan aktif. Teks berada di atas lapisan gelap untuk membatasi pengaruh warna latar. Umpan balik tekan memakai perubahan warna tanpa animasi tambahan.

TypeScript, ESLint, pemeriksaan versi Expo, autolinking Apple dan ekspor web produksi lulus. Autolinking menemukan GlassEffectModule, PinKdfModule dan AssistantCapabilityModule. Chromium 390 × 844 dengan Reduce Motion memverifikasi fallback solid, ukuran target, jarak bawah, penanda Beranda aktif dan navigasi Dompet, Statistik serta Profil. Expo Doctor mencapai 18/20 karena API skema Expo menolak koneksi dan React Native Directory gagal menyediakan metadata. Pengujian fisik masih perlu mencakup rendering UIKit pada iOS 26, kontras pada latar bergerak, perubahan preferensi aksesibilitas, VoiceOver, safe area, dan fallback versi iOS lama. [Tangkapan layar Chromium dengan data sintetis](media/fase-6a1/bilah-beranda-web.png)

## Fase 6A.2 · Beranda dan navigasi utama

Cabang `feat/ios-polish` berangkat dari `f8bf1d4471758ca7814142658c7478f3cffa7e5e`. Beranda kini mengelompokkan saldo, arus kas, komposisi pengeluaran, transaksi dan ringkasan. Catat, Transfer dan Asisten berada di bawah saldo dengan tujuan yang sudah ada. Bilah `PrimaryNavigation` menerima tujuan aktif dan berada di luar area gulir Beranda, dengan safe area serta target sentuh minimal 44 × 44. Bilah dirender di dalam rute terlindung. Kartu finansial memakai warna solid dan Glass hanya diterapkan pada bilah navigasi.

TypeScript, ESLint dan ekspor web produksi lulus. Chromium 390 × 844 dan 375 × 812 memverifikasi akses cepat, tujuan aktif, navigasi kembali, keadaan kosong, transaksi dan komposisi, gulir hingga aksi terakhir, serta tampilan sebelum dan sesudah membuka PIN. Saldo Rp123.456.788.887.345 tampil utuh dalam satu baris pada 390 × 844. Expo Doctor mencapai 18/20 karena API skema Expo menolak koneksi dan React Native Directory gagal menyediakan metadata. Pemeriksaan fisik iOS masih mencakup safe area, Dynamic Type, VoiceOver, dan rendering Liquid Glass saat preferensi aksesibilitas berubah. [Beranda dengan data sintetis](media/fase-6a2/beranda-390.png) · [Keadaan kosong](media/fase-6a2/beranda-375.png)

Regresi terarah bilah glass dan tautan langsung asisten luring juga lulus pada ekspor web yang sama.

## Fase 6A.3 · Transaksi, riwayat, dompet, kategori, dan statistik

Cabang `feat/ios-polish` berangkat dari `23654557f2e3e16b85abb945c50ec7dfaed7392c`. Checkpoint formulir dan riwayat `3dee46f5faf42d08b5661b933f758e685e777a8c` terverifikasi di GitHub. Input menampilkan pengelompokan ribuan saat fokus berpindah untuk nominal yang dapat diurai. Parser dan validasi simpan yang sama memeriksa input. Pratinjau transfer menampilkan nominal serta arah antar-dompet. Riwayat menampilkan filter aktif dan petunjuk saat hasil kosong. Rincian transaksi menampilkan asal dan tujuan serta status penghapusan.

Dompet dan Statistik memakai `PrimaryNavigation` di luar konten gulir. Tombol Beranda kembali ke rute akar dan tombol kembali halaman tetap tersedia. Statistik mempertahankan kalkulasi yang ada serta menambah indikator bagian pengeluaran, referensi tren, dan cakupan filter. Dompet dan kategori membedakan identitas, saldo, status dan tindakan. Efek glass tetap pada bilah navigasi. Dependensi dan skema data tetap mengikuti checkpoint sebelumnya.

TypeScript, ESLint, ekspor web produksi dan 25 tes Node/SQLite terarah lulus. Tiga alur Chromium produksi lulus pada 390 × 844 dan 375 × 812. Cakupan meliputi fokus Tab, pengelompokan dan validasi nominal, arah transfer, rincian serta konfirmasi hapus, pencarian dan filter, statistik dan tautan ke riwayat, keadaan kosong, arsip kategori/dompet, persistensi, dan konflik draf dompet lintas tab. Expo Doctor mencapai 18/20 karena API skema Expo menolak koneksi dan React Native Directory gagal menyediakan metadata. Pengujian fisik iPhone masih perlu mencakup papan ketik numerik, VoiceOver, Dynamic Type, safe area dan Liquid Glass. [Transfer 390 px](media/fase-6a3/transfer-390.png) · [Riwayat 375 px](media/fase-6a3/riwayat-375.png) · [Statistik 390 px](media/fase-6a3/statistik-390.png)

## Fase 6A.4 · Asisten, perencanaan, dan Profil

Cabang `feat/ios-polish` berangkat dari `2c336a41965f73c7639e858054433959adbd0940`. Asisten menempatkan input sebelum contoh, menerima pengiriman dari papan ketik, dan menonjolkan nominal draf serta keadaan belum lengkap. Jawaban wawasan dan tujuh simulasi memakai daftar metrik berlabel yang sama. Alur konfirmasi, sinyal sesi, sumber saran, dan kalkulasi memakai implementasi sebelumnya. Suite terarah Node/SQLite mencatat 67/67 tes lulus pada build fase ini.

Checkpoint asisten `11d0c1dc94dfe5704fb2e27404a620bed7652403` terverifikasi di GitHub. Profil kini memiliki kelompok keamanan, cadangan dan pemulihan, laporan, serta pengelolaan buku. Bilah utama Profil berada di luar area gulir dan di dalam gerbang PIN. Anggaran dan tabungan berbagi indikator kemajuan yang melaporkan persentase aktual kepada teknologi bantu. Utang, piutang, jadwal dan tagihan memakai ringkasan serta keadaan kosong berkelompok. Kalender menyesuaikan kisi dengan lebar panel dan menyediakan gulir mendatar pada ruang yang terlalu sempit untuk tujuh target 44 poin.

Checkpoint perencanaan dan Profil `8c4461e19a75fd01c270844e9460a57579bbe926` terverifikasi di GitHub. TypeScript, ESLint dan ekspor web produksi lulus. Chromium 390 × 844 dan 375 × 812 memverifikasi pengiriman lewat Enter, draf yang belum lengkap, jawaban baca-saja, tujuh hasil simulasi, tujuh kolom kalender, penanda agenda, navigasi Profil serta gerbang PIN. Regresi terarah meliputi konfirmasi dan rollback draf, simulasi luring, anggaran, tabungan, utang/piutang, jadwal/langganan, cadangan terenkripsi, pemulihan, dan ekspor CSV/PDF. Expo Doctor mencapai 18/20 karena API skema Expo menolak koneksi dan React Native Directory gagal menyediakan metadata. Verifikasi di iPhone masih diperlukan untuk papan ketik, VoiceOver, Dynamic Type, safe area dan Liquid Glass. [Draf asisten](media/fase-6a4/asisten-draf-390.png) · [Kalender](media/fase-6a4/kalender-390.png) · [Profil](media/fase-6a4/profil-375.png)

## Fase 6B.1 · Pengukuran awal

Basis `feat/ios-polish` adalah `17f90599d912c298fb192e7a6a727004efcc7dcc`. Pada Chromium Linux 390 × 844, membuka riwayat 10.000 transaksi sintetis memerlukan median 3.636,6 ms dan P95 3.896,8 ms. Browser memasang seluruh baris dan lima baris Beranda. Saat membuka Beranda, probe menemukan satu pembacaan buku IndexedDB per navigasi. Pada Node, tujuh simulasi berurutan memerlukan median 40,659 ms dan P95 41,844 ms. Skrip pengukuran disimpan agar kondisi yang sama bisa diulang setelah perubahan.

Checkpoint pengukuran `2a3abebb8982cb97616024bffb2f1a1521a4fc19` terverifikasi di GitHub. Riwayat memakai FlatList dengan satu area gulir. Ringkasan terhitung saat buku dimuat tetap bersama snapshot pada provider terlindung. Penanda hari WIB dan filter menentukan kapan Statistik perlu dihitung kembali. Perhitungan tren dan simulasi memakai batas waktu WIB numerik. Pada buku 10.000 transaksi median riwayat menjadi 343,9 ms dan median tujuh simulasi menjadi 1,373 ms. TypeScript, ESLint, ekspor web, 68 tes terarah dan verifikasi Chromium transaksi, statistik, simulasi luring, PIN dan pemulihan lulus.

Implementasi `80e1ac2065186f3806b2086ba04cd48cf0662379` terverifikasi pada cabang pengembangan. Profil Chromium memperlihatkan satu perhitungan ringkasan saat startup dan nol hitung ulang analitik selama enam perubahan tampilan filter. Waktu startup dan pembacaan ledger bervariasi. Ekspor JS web bertambah 854 byte mentah. Expo Doctor 18/20, dengan kegagalan eksternal pada API skema Expo dan metadata React Native Directory. Startup native, pembacaan Expo SQLite, daftar pada Hermes, dan biaya GPU Liquid Glass masih membutuhkan pengukuran iPhone. [Hasil, metode, median dan P95](PERFORMANCE.md)

## Fase 6B.2 · Aksesibilitas dan tata letak responsif

Cabang `feat/ios-polish` berangkat dari `35fb7a88ca7155fd3573330519027cac460d2919`. Pemilih formulir melaporkan nilai dan keadaan terbuka, memberi nama dialog, mempertahankan fokus pemicu di web, dan memakai penyesuaian papan ketik iOS. Layar bersama menerapkan inset samping. Grafik Statistik memakai baris berlabel untuk membuka rincian dengan target minimal 44. Cincin Beranda, nominal transaksi, kontrol periode, penanda kalender, serta indikator anggaran dan tabungan mendapat perbaikan keterbacaan atau semantik. Virtualisasi dan kunci identitas transaksi tetap dipakai. TypeScript, ESLint, ekspor web, 20 tes terarah, dan regresi Chromium transaksi pada 390 dan 375 px lulus. Penuntasan matriks teks besar dan dokumentasi perangkat dilanjutkan pada checkpoint berikutnya.

Checkpoint perbaikan kontrol `c2dde31be2e95ef150ffd22f884f3ef5717840d1` terverifikasi di GitHub. Audit lanjutan menemukan nilai indikator kemajuan hilang di pohon aksesibilitas Chromium dan judul Kalender serta nominal Statistik melampaui wadah pada 320 px dengan teks besar. Nilai ARIA kini tersedia dan teks dapat membungkus. Tes anggaran memeriksa bahwa indikator berlabel menyampaikan 90%.

Matriks Chromium 156 produksi lulus 8/8 pada 320 × 568, 375 × 812, 390 × 844, dan 430 × 932 dengan teks 100% serta 200%. Cakupan meliputi target 44 px, kontras label navigasi minimal 4,5:1, dialog yang dapat ditutup dengan Escape dan mengembalikan fokus, status pilihan, drill-down grafik, dan fallback bilah solid dengan serta tanpa preferensi pengurangan gerak dan transparansi. Riwayat diuji dengan Tab melalui 32 transaksi pada buku 1.000 entri serta pencarian transaksi terakhir. Uji memberi jeda 85 ms antara Tab agar batch sempat terpasang. Tanpa jeda dalam pengujian sintetis, fokus dapat mendahului pemasangan batch. Uji gulir dan pencarian pada 10.000 entri melihat 19 tombol transaksi terpasang pada frame awal, termasuk lima di Beranda.

Regresi Chromium transaksi, anggaran, asisten, kalender, Profil, PIN dan permukaan glass lulus. TypeScript, ESLint, ekspor web produksi dan 20 tes terarah lulus. Expo Doctor lulus 18/20 karena API skema Expo menolak koneksi dan React Native Directory gagal memberi metadata. VoiceOver, Dynamic Type, papan ketik iOS, inset fisik, Liquid Glass native dan transisi PIN pada perangkat masih menunggu verifikasi. [Daftar uji iPhone](BUILD_IOS.md#daftar-uji-aksesibilitas-pada-iphone-fisik--fase-6b2)

## Fase 6C.1 · Persiapan Release iOS

Basis `feat/ios-polish` adalah `f0b408d7daf5f3556b59cf7695c6d2edfb9a3f28`. Tiga profil EAS Release mencakup simulator, distribusi internal dan produksi. Ikon serta tanda buku berwarna emas dibuat untuk aplikasi ini. Prebuild iOS terisolasi menghasilkan aset native, storyboard, skema URL dan manifest privasi dengan alasan akses uptime untuk penghitung waktu penguncian. Ketiga profil lolos resolusi konfigurasi EAS CLI 28.2.0. Pemeriksaan dependensi, TypeScript, ESLint, 27 tes terarah serta ekspor web dan Hermes iOS lulus. Penautan akun Expo, signing, kompilasi Xcode dan pemasangan perangkat masih menunggu verifikasi terpisah.

Checkpoint konfigurasi dan aset `9ae5bcb84a18912c67e3f50a30809eb0b480ba0d` terverifikasi di GitHub. Eksportir Hermes menghasilkan bytecode versi 99 (5,2 MB); seluruh 26 rujukan aset tersedia. Tiga TTF cocok byte per byte dengan sumber baik di ekspor Hermes maupun bundle untuk penyematan. Autolinking menemukan 21 paket, provider terarah memuat kedua kelas lokal. Autolinker SDK membatasi pemindaian makro Apple ke Darwin sehingga provider lengkap, kompilasi dan link native masih perlu diuji pada Mac. Expo Doctor 18/20; layanan skema Expo menolak koneksi dan React Native Directory gagal memberi metadata.

Uji Chromium 320 × 568 dengan teks 200% dan 1.000 transaksi sintetis menemukan fokus keluar dari urutan pada baris #72 dalam percobaan hingga 128 Tab tanpa jeda. Baris tersedia ketika assertion menunggu, tetapi tidak memperoleh fokus. Dengan jeda 85 ms, seluruh 128 perpindahan lulus. Pada buku 10.000 entri, pemeriksaan gulir dan pencarian transaksi terakhir lulus dengan 19 tombol transaksi terpasang pada pengukuran awal (termasuk Beranda). Jendela virtualisasi dipertahankan. Fokus cepat tetap menjadi masalah terbuka untuk pengujian Full Keyboard Access dan VoiceOver.

Risiko tersisa mencakup kelas proteksi aktual SQLite beserta sidecar, penyertaan Documents dalam backup sistem dan akses setelah pemulihan ke perangkat lain. Verifikasi Release mandiri masih membutuhkan proyek Expo tertaut, macOS untuk simulator, signing untuk perangkat dan uji buka pertama di mode pesawat. [Perintah PowerShell, audit dan daftar uji iPhone](BUILD_IOS.md)

## Fase 6C.2A · Kesiapan build native pertama

Audit 13 Desember 2026 pada cabang `feat/ios-polish` memverifikasi basis `755a79894b2216238aa383755286f30e3ea5cc7c` terhadap GitHub. Profil EAS Release berpindah dari Xcode 27.1 RC ke image stabil `macos-tahoe-26.6-xcode-27.2` (Xcode 27.2, 27B52, Swift 6.4). EAS CLI 28.2.0 berhasil meresolusi ketiga profil beserta Node, konfigurasi Release, distribusi dan target simulator. Dependensi dan sumber aplikasi tetap pada checkpoint sebelumnya. Audit ini memakai hasil prebuild, ekspor dan tes 6C.1.

Panduan PowerShell mencakup login Expo, verifikasi tautan proyek, langkah simulator dan signing internal serta prompt yang perlu ditangani pemilik. UUID proyek, akses dan kuota EAS belum terverifikasi dengan sesi pemilik. Signing ad hoc dan UDID berlaku untuk build internal. Build pertama masih menunggu otorisasi pemilik. Autolinking lengkap, kompilasi Swift, Foundation Models, SQLite dan Liquid Glass belum diverifikasi pada worker macOS. Risiko proteksi file SQLite dan cadangan sistem tetap terbuka. [Panduan build iOS](BUILD_IOS.md#release-eas-cloud-dari-windows)

## Redesign R1 · Tampilan adaptif

Cabang `feat/ui-redesign` dimulai dari `1a8c658522ef159c693394c5417a5d1bffc90123`. Penyedia tema di atas gerbang PIN menyelaraskan navigasi, status bar, kontrol, keyboard dan dialog. Pilihan Sistem (bawaan), Terang atau Gelap disimpan di preferensi SQLite KV terpisah pada iOS dan localStorage pada web. DynamicColorIOS dan variabel CSS memperbarui gaya statis. Antarmuka memakai font sistem, sementara laporan PDF tetap menyematkan DM Sans. TypeScript serta 9 tes PIN dan sesi lulus.

Checkpoint tema `5f42fb3d1cb9d45aa2463ed600b3e5be73e83d38` terverifikasi di GitHub. Beranda memakai kartu saldo dengan gradasi halus, pintasan Catat, Transfer dan Asisten, diagram batang berpasangan, riwayat terbaru serta akses ke komposisi, dompet dan rencana. Grafik memakai tujuh hari kalender hingga hari ini di Asia/Jakarta dan perhitungan `summarize` per hari. Nilai atas mencakup seluruh riwayat. Dock dan tombol tambah berada di luar area gulir, di dalam gerbang PIN.

TypeScript, ESLint dan ekspor web produksi lulus. Chromium memverifikasi 390 × 844 dan 375 × 812, termasuk perubahan Sistem, Terang dan Gelap, pergantian luring, pemuatan ulang, layar PIN saat tema sistem berubah, nominal panjang, keadaan kosong, navigasi dan transaksi. Uji aksesibilitas pada kedua ukuran dengan teks 100% dan 200% lulus 4/4, termasuk kontras label dock, target sentuh dan preferensi pengurangan gerak/transparansi. Regresi PIN terpisah memeriksa blokir persisten dan sembilan tautan langsung. Browser memakai permukaan solid. Uji iPhone masih diperlukan untuk Dynamic Type, VoiceOver, inset perangkat, keyboard, perpindahan tampilan sistem dan Liquid Glass native. [Terang](media/redesign-r1/terang.png) · [Gelap](media/redesign-r1/gelap.png)

## Redesign R1.1 · Polesan Beranda

Cabang `feat/ui-redesign` memakai basis `8349650633103430159ec7eaeafb9dd91613858e`. Kartu saldo memakai gradasi halus tanpa ornamen garis. Tombol Catat, Transfer, dan Asisten memakai Glass bundar dengan umpan balik tekan tanpa animasi. Grafik tujuh hari kalender WIB mempertahankan `summarize` dan navigasi Statistik. Hari ini terpilih saat pertama dibuka. Pilihan melalui sentuhan atau keyboard menampilkan nominal persis dan memperbarui status aksesibel. Transaksi terbaru memakai simbol kategori umum, ikon tersimpan untuk kategori lain, dan warna kategori sebagai tint. Kategori arsip tetap dapat ditampilkan dari transaksi lama.

TypeScript, ESLint, ekspor web, serta 14 tes PIN, sesi dan analitik lulus. Empat kombinasi Chromium lulus (Terang dan Gelap pada 390 × 844 dan 375 × 812), termasuk pilihan hari lewat keyboard, Rp0, nominal panjang, ikon kategori kustom yang diarsipkan, tautan Statistik, keadaan kosong dan gerbang PIN. Uji aksesibilitas pada teks 100% dan 200% lulus 4/4. Expo Doctor 17/20 karena konektivitas skema, metadata React Native Directory, dan rekomendasi versi Expo, Expo Router, FileSystem serta SQLite. Browser memakai fallback Glass solid. Liquid Glass, VoiceOver, dan Dynamic Type masih perlu divalidasi di iPhone. [Terang](media/redesign-r11/terang.png) · [Gelap](media/redesign-r11/gelap.png)

## Redesign R2 · Transaksi, riwayat, dompet dan kategori

Basis `e3d43ec9a609cacfe193f292ef1a9933df36e008` pada `feat/ui-redesign`. Checkpoint implementasi `f416188d68885316f1209ac0eaf599431389e0a8` terverifikasi di GitHub. Formulir memakai nominal tabular, pemilih yang dapat dicari, detail berkelompok, validasi, dan footer simpan yang mengikuti safe area di dalam penyesuaian keyboard. Riwayat mengelompokkan baris per tanggal WIB, menampilkan ikon kategori dan chip filter, serta memisahkan mutasi pokok seperti sebelumnya. Dompet dan detail transaksi memakai kartu ringkasan frosted. Beranda R1.1, identitas transaksi, data arsip, perhitungan, skema, dan profil EAS dipertahankan.

TypeScript, ESLint, ekspor web produksi dan 24 tes Node terarah lulus. Regresi Chromium transfer, pencarian pemilih, pemulihan fokus, format nominal besar, filter, statistik dan navigasi lulus di Terang dan Gelap pada 390 × 844 serta 375 × 812. Regresi browser inti lulus pada kedua ukuran, termasuk pembuatan, edit, hapus, kategori kustom, arsip, pemulihan dan konflik edit pada dua tab. Regresi PIN mencakup blokir persisten dan sembilan tautan langsung. Preview dengan buku sintetis lulus uji buka-rute.

Investigasi fokus membandingkan baseline R1.1 dan ekspor R2 pada 375 × 812 dengan 1.000 transaksi. Probe menjalankan 128 Tab beruntun tanpa jeda buatan pada teks 100% dan 200%. Kedua ekspor lulus pengujian tersebut. Jumlah baris terpasang tetap di bawah 100 dan parameter virtualisasi dipertahankan. Hasil ini tidak menutup kemungkinan gangguan fokus sesekali pada perangkat atau kondisi berbeda.

Catatan Expo Doctor R1.1 (17/20) tetap berlaku sebagai catatan dependensi. Pemeriksaan skema dan React Native Directory gagal karena layanan eksternal. Rekomendasi versi pada audit tersebut adalah Expo ~58.1.3 (terpasang 58.1.2), Expo Router ~58.1.0 (58.0.35), FileSystem ~58.0.18 (58.0.17), dan SQLite ~58.0.19 (58.0.18). R2 mempertahankan versi dan lockfile. Keyboard native, safe area, VoiceOver, Dynamic Type, dan Liquid Glass masih perlu diuji pada iPhone.

[Transfer](media/redesign-r2/transfer.png) · [Riwayat](media/redesign-r2/riwayat.png) · [Dompet](media/redesign-r2/dompet.png) · [Kategori](media/redesign-r2/kategori.png)

## Pemasangan skill resmi Expo

Pada basis R2 `815fbaebfac19202d42cb19a386d2543c37e21a1` di `feat/ui-redesign`, dipasang 25 skill dari snapshot resmi Expo `6ec5639dbb9c75b2e5ee89ff7f0b2c1c0bae9f1f`. ZIP cocok dengan arsip commit upstream. Semua 25 frontmatter, metadata agen, lisensi, dan 138 berkas skill dipertahankan. Tiga skrip pendamping dibaca tanpa dijalankan. [Asal arsip, lisensi dan catatan audit](../.agents/skills/README.md)

## Setup dependensi Native UI

Basis `8adfc20f912543e6b24d6e68ea908dd3047dd2a4` di `feat/ui-redesign`. Instalasi `npx expo install expo-symbols @expo/ui` memilih `expo-symbols@58.0.5` dan `@expo/ui@58.1.2` untuk SDK 58. Expo tetap 58.1.2, React Native 0.88.2, React 19.3.0 dan `expo-glass-effect@58.0.6`. Lockfile npm bertambah tiga paket, termasuk font Material Symbols sebagai dependensi transitif. Podspec ExpoSymbols dan ExpoUI menargetkan iOS 16.4 dan mendeklarasikan Swift 5.9. Autolinking Apple menemukan ExpoSymbols, ExpoUI, ExpoGlassEffect, dan ExpoModulesWorklets. [Dokumentasi Expo Symbols](https://docs.expo.dev/versions/v58.0.0/sdk/symbols/) · [Dokumentasi Expo UI](https://docs.expo.dev/versions/v58.0.0/sdk/ui/)

Untuk iterasi desain berikutnya, gunakan `SymbolView` dengan nama SF Symbols yang tersedia di iOS sasaran. Pada web gunakan `fallback` berupa `Glyph` yang sudah ada, atau nama `web` untuk Material Symbols bila padanannya sesuai. Mulai dari `Host` universal dengan `Button`, `FieldGroup`, `Switch`, `Picker` atau `BottomSheet` untuk kontrol lintas platform. Gunakan `List` dan `ListItem` untuk grup pengaturan pendek serta pertahankan `FlatList` untuk riwayat virtual. Untuk kebutuhan spesifik iOS, gunakan `@expo/ui/swift-ui` di komponen `.ios.tsx` dengan fallback web. Pertahankan token dan gerbang kemampuan pada komponen Glass yang sudah ada, termasuk Reduce Motion dan Reduce Transparency. Uji komposisi SwiftUI dengan Glass pada perangkat sebelum mengadopsinya.

Ekspor web produksi lulus. Probe Chromium terpisah memverifikasi fallback eksplisit SF Symbols, font Material Symbols web, serta klik `Button` di dalam `Host` universal. Preview tanpa iframe lulus untuk Beranda, Tambah Transaksi, Dompet, dan Statistik. Berkas bootstrap pemulihan preview dan data demo tetap identik. Portal eksternal mengalihkan konteks tanpa sesi ke login OpenAI. Rendering SwiftUI, SF Symbols dan Liquid Glass pada iPhone masih menunggu verifikasi perangkat.

`expo install --check` melaporkan empat ketidaksesuaian versi yang sama sebelum dan sesudah instalasi. Expo 58.1.2 disarankan ~58.1.3, FileSystem 58.0.17 disarankan ~58.0.18, Router 58.0.35 disarankan ~58.1.0, dan SQLite 58.0.18 disarankan ~58.0.19. ESLint keluar dengan kode 0 dan satu peringatan lama tentang alias `typography` yang tidak terpakai. TypeScript gagal dengan TS2339 di `src/screens/WalletForm.tsx:42` karena `type.money` mengacu pada `WalletType` alih-alih alias token `typography`. Baris tersebut sudah ada pada checkpoint dasar.

## Apple Glass 3.1 · Beranda produksi

Cabang `feat/ui-redesign` memakai basis `dbced88f256669874a0c71c3e4792e8f50e6dc7d`. Beranda mengadopsi prototipe B 3.1 dengan kanvas Apple White `#F5F5F7` dan Midnight Dark `#09090B`, kartu saldo frosted, nominal tabular 35 pt yang menyesuaikan panjang nilai, pintasan bundar, baris transaksi ringkas, serta dock dan tombol tambah di luar area gulir. Kontrol mata memengaruhi nominal saldo utama selama Beranda terbuka. Grafik berpasangan memakai ringkasan transaksi tujuh hari WIB yang sudah ada dan menampilkan tanggal serta nominal setelah dipilih. Tautan Statistik tetap tersedia. Komponen bersama menerapkan gaya baru ketika dipakai di Beranda. Galeri dan bootstrap pemulihan preview tetap tersedia.

Ekspor web produksi, `git diff --check`, dan 14 tes Node terarah untuk PIN, sesi dan analitik lulus. Chromium lulus 4/4 kombinasi Terang/Gelap di 390 × 844 dan 375 × 812, mencakup grafik dengan sentuhan dan keyboard, navigasi, nominal panjang, kategori arsip, gulir, Beranda kosong dan gerbang PIN. Capture terpisah memverifikasi tema, saldo Rp30.967.500 dan sembunyikan/tampilkan saldo pada kedua tema dengan buku sintetis yang sama. ESLint lulus dengan peringatan lama `typography` di `WalletForm.tsx`. TypeScript masih gagal pada TS2339 lama di `WalletForm.tsx:42` yang terdokumentasi pada checkpoint dasar. Layar Dompet berada di luar lingkup perubahan ini.

Preview lokal mengembalikan HTTP 200. Portal Cloud memerlukan sesi pemilik dan mengembalikan HTTP 401 saat diuji tanpa sesi. Permukaan Glass di browser disimulasikan. Safe area perangkat, SF Symbols dan Liquid Glass native masih perlu verifikasi iPhone. [Terang](media/apple-glass-31/terang.png) · [Gelap](media/apple-glass-31/gelap.png)

### Apple Glass 3.1 · Pembersihan teknis formulir dompet

Basis `cd00ed0f1859b9ffdb01e6e4ebe1e8eb2e131a6d` di `feat/ui-redesign`. Ringkasan saldo awal memakai `typography.money` dari token tema, sehingga `type` tetap merujuk pada jenis dompet di formulir. TS2339 dan peringatan lint terkait alias tipografi terselesaikan.

TypeScript, ESLint, ekspor web produksi terisolasi, dan regresi Chromium di 390 × 844 serta 375 × 812 lulus. Regresi mencakup pembuatan dompet pertama dengan nominal panjang, penambahan dompet, serta pemilihan dompet untuk transfer. Pengujian memakai buku sintetis dan server terpisah dari preview aktif.

## Redesign R3 · Statistik Apple Glass 3.1

Basis `54c8a0956f54725bf6f5b83a601b68dfc636089f` pada `feat/ui-redesign`. Statistik memakai kanvas, kartu frosted, angka tabular dan dock Beranda 3.1. Komposisi kategori, dompet, dan perbandingan memakai bagian terintegrasi dengan pemisah tipis. Grafik batang memakai bucket analitik WIB yang sudah ada dan membuka tanggal terbaru pada halaman aktif. Pemilihan batang lewat sentuhan atau keyboard menampilkan nominal persis, termasuk Rp0. Tautan riwayat memakai batas bucket terpilih serta filter aktif. Pilihan periode, paginasi, metrik, dan perhitungan tetap sama.

TypeScript, ESLint, ekspor web produksi, dan lima tes analitik lulus. Chromium lulus dalam empat kombinasi tema dan ukuran 390 × 844 serta 375 × 812. Cakupan mencakup nominal Rp750.000.000.250.000, skala teks web 200%, nilai batang, periode khusus, filter, paginasi, dan tautan riwayat. Regresi PIN lulus untuk sepuluh tautan langsung, termasuk Statistik. Preview aktif lulus lewat data sintetis dan rute Statistik. Portal eksternal mengembalikan HTTP 401 tanpa sesi pemilik. Glass browser memakai fallback. Liquid Glass, SF Symbols, VoiceOver dan Dynamic Type masih perlu verifikasi di iPhone. [Terang](media/redesign-r3/terang.png) · [Gelap](media/redesign-r3/gelap.png)

## Apple Glass 3.2 · Penyatuan sistem desain

Basis `b7b71a46bf5961c9d7dee67e3a29822db13c3823` pada `feat/ui-redesign`. Satu palet di `theme.ts` menggantikan pembagian palet Beranda dan layar lain. Beranda mempertahankan hierarki saldo, pintasan dan grafik 3.1. Dompet, anggaran, perencanaan, agenda dan keadaan kosong kini memakai bagian terintegrasi, baris berikon dan pemisah. Dock memakai material, simbol dan target yang sama di empat tujuan utama. Browser memakai `backdrop-filter` dengan fallback solid untuk pengurangan transparansi, forced colors dan browser tanpa dukungan. Konfigurasi native dan dependensi tidak berubah.

Perbandingan memakai buku sintetis, waktu WIB, dan lebar 390 poin yang sama. Saldo Rp27.349.500 tetap sama. Tinggi konten gulir turun dari 2.345 menjadi 2.044 piksel CSS di kedua tema. Chromium Linux 156 melaporkan font aktual nominal saldo berubah dari Noto Sans Bold pada 3.1 ke Liberation Sans Bold pada 3.2. Urutan font web meminta Arial, Liberation Sans, lalu sans-serif. Inter berlisensi OFL 1.1 belum dibundel. Windows dan material iOS belum diuji. [Sistem desain](DESIGN_SYSTEM.md)

TypeScript, ESLint, ekspor web produksi dan 23 tes Node analitik, anggaran, perencanaan dan jadwal lulus. Chromium lulus untuk Beranda di 390 × 844 dan 375 × 812, dock di empat tujuan pada 320 dan 390 poin pada kedua tema, anggaran dan perencanaan pada dua ukuran, serta gerbang PIN pada sepuluh tautan langsung. Regresi jadwal dan langganan lulus pada kedua ukuran saat diulang. Satu percobaan awal menemukan dua kecocokan teks riwayat. Probe lanjutan pada 390 poin menemukan satu baris terlihat dan pengulangan skrip asli lulus tanpa perubahan scheduler. Probe preview memverifikasi buku demo, blur, dan enam tujuan ringkasan. Portal eksternal mengembalikan HTTP 401 tanpa sesi pemilik. Expo Doctor 17/20 karena validasi skema Expo, metadata React Native Directory, dan empat rekomendasi versi lama.

Beranda penuh pada lebar 390 poin dengan dock di akhir tangkapan. [Terang terisi](media/apple-glass-32/terang-terisi.png) · [Gelap terisi](media/apple-glass-32/gelap-terisi.png) · [Terang kosong](media/apple-glass-32/terang-kosong.png) · [Gelap kosong](media/apple-glass-32/gelap-kosong.png)

### Inter 4.1 untuk web

Pada basis `c8ef42e9898e2428e70d55754ff5cef28ae1bdb3` di `feat/ui-redesign`, WOFF2 dan lisensi SIL OFL 1.1 diambil dari rilis resmi Inter 4.1 karena arsip unggahan belum tersedia di workspace. Font dimuat dari ekspor web. iOS memakai font sistem. TypeScript, ESLint, dan ekspor web produksi lulus. Chromium pada kedua tema merender Inter Variable di nominal panjang tanpa membungkus pada lebar 390 piksel.

## Showcase komponen native · Persetujuan visual

Basis `d20d163dc4bf1cdc6420a9efe6e2d41c51898bd1` pada `feat/ui-redesign`. Showcase memakai proyek Expo terpisah di `src/showcase` dan prefiks web `/showcase/`. Tidak ada perubahan pada rute produksi, gerbang PIN, transaksi, penyimpanan, EAS, atau lockfile. Perbandingan menggunakan satu fixture Rupiah, Inter Variable lokal di web, dan font sistem di iOS.

Empat tab mencakup NativeTabs, kontrol SwiftUI dan Liquid Glass regular/prominent, Segmented Picker, daftar berkelompok dengan SF Symbols, formulir, menu, sheet, saldo frosted, dan grafik batang. Browser memakai padanan interaktif dengan label simulasi. TypeScript, ESLint, ekspor web, dan ekspor JavaScript Hermes iOS lulus. Chromium menguji tema Terang dan Gelap pada lebar 390 dan 320, termasuk pemilihan grafik, kontrol, perubahan data fixture, pembukaan sheet dan tidak adanya akses IndexedDB atau data tersimpan. Ekspor Hermes menguji bundling. Kompilasi Xcode dan tampilan iPhone tetap belum diverifikasi.

[Petunjuk showcase dan tangkapan layar](UI_SHOWCASE.md)

### Diagnostik visual · Viewport 390 × 844

Basis `8f4ab138cbc9950d81e15e1439c3cba0d006fc8c` pada `feat/ui-redesign`. Rute showcase `/showcase/diagnostics/` membandingkan dua komponen produksi dengan simulasi browser independen, material di atas motif yang digulir, dan CSS terhitung. Semua tangkapan baru berukuran 390 × 844. Uji Chromium lulus di kedua tema, termasuk render font Inter Variable, piksel kaca yang berubah saat motif bergulir, fallback solid, dan kedua batas simulasi safe area. Regresi showcase, TypeScript, ESLint, serta ekspor web lulus. Portal preview memerlukan sesi pemilik. Perilaku native masih memerlukan build iOS dan uji perangkat. [Hasil dan tangkapan layar](UI_SHOWCASE.md#diagnostik-fidelitas-web)

### Kesiapan build iOS showcase

Basis `a0f4c5abfe2863c75685155920c4d359b4a4bd99`. Checkpoint implementasi `3099d2c88c45277cd460a4a52d05efd5e9ea55c0` di `feat/ui-redesign`. `src/showcase` menjadi npm workspace dan mendaftarkan 16 dependensi langsung memakai versi yang sudah terkunci. Hanya ada satu lockfile dan versi paket produksi tetap sama. Profil `showcase-simulator` menetapkan Simulator iOS Release, image Xcode 27.2, dan bundle ID tetap `com.ramadhan797.personalfinance.showcase`. Profil EAS produksi dipertahankan.

Arsip sumber lokal yang dihasilkan dengan Git packager EAS CLI 28.3.1 dari checkout bersih memuat lockfile, sumber showcase, komponen bersama, serta font dan lisensi Inter. `npm ci` di hasil ekstraksi berhasil memasang 834 paket. Autolinking Apple dari `src/showcase` menemukan Expo UI, Glass Effect, Router, dan Symbols, serta screens, safe area, dan SVG. Resolusi standar Podfile juga lulus. Paket PIN, SQLite, dan autentikasi produksi tidak ikut autolinking showcase. Expo Config melaporkan SDK 58 dan identitas showcase. Prebuild terisolasi tanpa instalasi pods menghasilkan proyek Xcode dengan konfigurasi Release dan deployment target iOS 16.4.

TypeScript, ESLint, ekspor web, Hermes iOS, serta regresi Chromium showcase dan diagnostik lulus. Inter WOFF2 dan lisensinya pada ekspor web identik dengan sumber. Pemeriksaan dependensi terhadap matriks lokal SDK lulus. Expo Doctor mencatat 17/20 karena dua layanan eksternal gagal diakses dan rekomendasi versi terbaru untuk Expo serta Expo Router. Proyek belum ditautkan dan kompilasi Xcode belum diverifikasi. Build dan sesi simulator belum dimulai. [Profil dan langkah verifikasi](UI_SHOWCASE.md#profil-ios-simulator-release)

### D1–D2 · Financuy — Hybrid Premium Fintech

Basis `57c8dfd90c2d22345a51678827378a9837b75493`. Checkpoint implementasi `4322b7536ff95967fbc8f0a3958947ca4b84c68f` pada `feat/ui-redesign` menambahkan satu dashboard di `/showcase/hybrid-premium`. Palet hijau pinus dan limau, kontur kartu saldo, grafik mingguan, dompet, dan transaksi tabular memakai data Rupiah sintetis. Pemeriksaan Liquid Glass dipakai bersama dengan perbandingan native. Rute lama dikelompokkan dengan URL yang sama. Tidak ada perubahan pada produksi, dependensi, identitas Expo atau EAS.

TypeScript, ESLint, 105 tes repositori, ekspor web produksi dan showcase, ekspor bundle Hermes showcase iOS, serta regresi Chromium untuk showcase dan diagnostik lulus. Dashboard lolos di kedua tema pada lebar 390 dan 320 px. Chromium memeriksa nominal, lebar gulir, batas dock, inset simulasi atas 44 px dan bawah 34 px, tema, keyboard, serta isolasi penyimpanan. Empat tangkapan layar web berukuran 390 × 844. Expo Doctor lulus 18/20. Pemeriksaan skema Expo dan metadata React Native Directory terhambat akses jaringan.

Tampilan Liquid Glass, SF Symbols, Dynamic Type dan VoiceOver masih perlu diperiksa pada perangkat. Build EAS tidak dijalankan. [Rute, verifikasi ulang, dan tangkapan layar](UI_SHOWCASE.md#financuy--hybrid-premium-fintech)

### Handoff V0 · Violet Fintech V2.0

Basis aplikasi `083f0610cf074b508603cf9d3104fe808a7e8fc0` pada `feat/ui-redesign`. Handoff memeriksa 14 SVG Page 2 di ukuran 390 × 844, mencatat skala Lato, token, gradien, kontur dan dock, serta memetakan tujuh keluarga layar ke inventaris 33 rute produksi. Chromium merender seluruh SVG secara offline dengan Lato. Kontras beberapa elemen tema terang perlu ditinjau, layar Dompet belum memiliki SVG, dan Rencana keuangan belum memiliki satu rute produksi. Izin distribusi ulang aset grafis belum terverifikasi. Implementasi visual belum dimulai. [Dokumen handoff](design/violet-fintech/README.md)

### V1 · Fondasi Violet Fintech V2.0

Basis `2c135626c701893fcafa817c6a01b5ca14687014` pada `feat/ui-redesign`. Rute `/showcase/violet-foundation` menyediakan Lato berlisensi OFL, token dan komponen Violet, placeholder ilustrasi, serta kandidat kontras opt-in. TypeScript, ESLint, 105 tes repositori, ekspor web, dan ekspor JavaScript iOS lulus. Uji Chromium mencakup tema terang/gelap pada lebar 320, 390, dan 430 px, nominal panjang, teks 150%, serta inset simulasi. Regresi showcase perbandingan dan Hybrid Premium lulus. Expo Doctor lulus 18/20. Dua pemeriksaan jaringan terhambat akses Expo dan React Native Directory. Izin ilustrasi, persetujuan kandidat kontras, dan verifikasi perangkat iOS masih terbuka. [Fondasi dan bukti](design/violet-fintech/foundation-v1.md)

### V1.1 · Fidelitas Beranda Violet

Basis `a28f2ed691c39c54581298b76f33c38e56517b3c`, checkpoint implementasi `20e35a2d5ae83f67cb9c789667d0c1e7bfeadd05` di `feat/ui-redesign`. Rute `/showcase/violet-home` memakai geometri Page 2, empat artwork orisinal, carousel, saldo yang dapat disembunyikan, dan dua seri arus kas sintetis. Diagnostik V1 mempertahankan pilihan kandidat saat tema berganti. Empat tangkapan web mencakup tema terang/gelap dalam palet asli dan kandidat.

TypeScript, ESLint, 105 tes repositori, ekspor web produksi dan showcase, serta regresi Chromium lulus. Beranda diperiksa pada 320, 390 dan 430 px, termasuk teks 150%, nominal panjang, carousel, kontrol keyboard dan inset simulasi. Ekspor produksi tidak memuat rute baru. Expo Doctor mencapai 18/20 karena dua pemeriksaan akses jaringan. Persetujuan kandidat dan validasi perangkat iOS masih terbuka. [Hasil V1.1](design/violet-fintech/home-v1.1.md)

### P2.2 · Handoff Soft Playful dan sumber aset

Basis `902feb30b0327319b85f11fc5cf2a378c3e38d18` pada `feat/ui-redesign`. Commit handoff ini mendokumentasikan 32 frame P2.1, geometri dan peta rute, audit kontras, rencana implementasi, serta contact sheet. Enam aset Fluent dan sebelas SVG Lucide lolos verifikasi sumber dan lisensi. Tiga font Lato lama tercatat di manifest. CDN kandidat 3dicons dan dua referensi Dribbble tidak dapat diakses dari Cloud. Persetujuan Finny, perlakuan kontras dan slot ilustrasi terbuka diperlukan sebelum implementasi. Perubahan terbatas pada dokumen dan aset handoff. [Handoff P2.2](design/soft-playful/DESIGN_SYSTEM.md)

### P3 · Fondasi Soft Playful Fintech

Basis `cdff5531890fc1cb2103da53ee9ec54d162e6779` pada `feat/ui-redesign`. Commit implementasi ini menambahkan `/showcase/soft-playful` dengan Beranda P2.1, kandidat Fluent Fox 3D dan kontras, panel grafik, progres, serta dock concave 74 pt. Data sintetis terisolasi dari produksi. Uji Chromium mencakup kedua tema pada lebar 320, 390 dan 430 serta byte aset dan font aktual. TypeScript, ESLint, 105 tes, ekspor web, dan ekspor bundle JS iOS lulus. Dua pemeriksaan jaringan Expo Doctor gagal (18/20). Persetujuan maskot dan pengujian pada iPhone masih terbuka. [Handoff dan tangkapan P3](design/soft-playful/SHOWCASE_P3.md)

### P4.1 · Integrasi Beranda produksi

Basis `ecb2857c804ab9265713869d23d956cbdb2d9a0f` pada `feat/ui-redesign`. Commit integrasi ini mempromosikan fondasi Soft Playful ke modul bersama, menghubungkan Beranda ke buku produksi, serta membedakan saldo dompet, dana bebas alokasi dan arus kas bulanan WIB. Aksi memakai rute produksi dan tombol mata mencakup nominal turunan. Fluent Fox tetap di showcase. TypeScript, ESLint, 107 tes, ekspor web dan ekspor JS iOS lulus. Expo Doctor 18/20 karena akses jaringan. Native dan persetujuan maskot masih terbuka. [Perbandingan dan verifikasi](design/soft-playful/PRODUCTION_P4.1.md)

### R3 · Fondasi Starpay

Basis `63078f2a66795ce850ff5cc6da10f002ef77e4d5` di `feat/ui-redesign`. Commit ini menambahkan Beranda dan Statistik showcase dengan Poppins berlisensi, geometri Starpay terukur dan data demonstrasi. Dua SVG kartu sumber lulus perbandingan path dan transform dan dirender dalam review privat. Rendisi WebP 3dicons belum terverifikasi. Beranda dan Statistik produksi tetap pada P4.1. TypeScript, ESLint, 107 tes, uji Chromium kedua tema dan ekspor web serta JavaScript iOS lulus. Expo Doctor 18/20 karena akses jaringan. Menunggu persetujuan visual sebelum R4. [Bukti dan pemetaan sumber](design/starpay-r3/README.md)

### R3.1 · Integrasi aset dan penyempurnaan showcase

Basis `d9320bbd1ab5ead1596006a5a69a5b3bb1b45fca`. Beranda dan Statistik R3 menampilkan ringkasan lebih awal dan memperjelas seleksi grafik. Review privat merender kembali dua vektor Starpay dan menambahkan Kalender 3dicons yang cocok dengan gambar katalog resmi. Screenshot 390 × 844 dan halaman penuh berada di Cloud untuk persetujuan visual. [Rincian perubahan dan sumber](design/starpay-r3/REFINEMENT_R3.1.md)

### R3.3 · Polesan visual Beranda dan Statistik

Basis `49246590c3c9e8ed64cd005fcb360719e33bed1b`. Beranda dan Statistik showcase memakai varian B, Plus Jakarta Sans 400/700/800 dan Phosphor Core 2.1.1. Aksi cepat berukuran 29 pt dengan empat palet semantik, tab 24 pt memakai Fill pada tujuan aktif, dan FAB 74 pt memakai plus Regular. Carousel mempertahankan proporsi kartu, petunjuk geser dan ornamentasi pada overlay privat. Delapan tangkapan publik memakai kartu polos dan ikon Kalender berlisensi. [Aset dan verifikasi R3.3](design/starpay-r3/POLISH_R3.3.md)
