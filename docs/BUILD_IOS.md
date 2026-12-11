# Build dan uji iOS

Proyek memakai Expo SDK 58, React Native 0.88 dan Node 24 LTS. JavaScript, ekspor web, pengujian SQLite dalam memori, dan bundling Hermes untuk iOS dapat dilakukan di Linux. Kompilasi native membutuhkan macOS dengan Xcode, iOS SDK dan CocoaPods yang kompatibel dengan SDK Expo pilihan.

## Pengembangan dan build lokal

1. Pada Mac, pilih versi Xcode yang mendukung SDK 58 dan perangkat sasaran. Jalankan npm ci di akar repositori.
2. Jalankan npx expo run:ios untuk membuat proyek native dari app.json, memasang pods dan menjalankan simulator. Untuk iPhone terhubung, tambahkan --device dan pilih tim penandatanganan di Xcode.
3. Bundle ID awal adalah com.ramadhan797.personalfinance. Pastikan ketersediaannya pada tim Apple yang dipakai sebelum distribusi. Simpan konfigurasi proyek di app.json agar hasil prebuild dapat dibuat kembali.
4. Jalankan npx expo run:ios --configuration Release --device untuk menguji build yang memuat bundel JS dan font secara lokal. Untuk TestFlight, arsipkan skema Release melalui Xcode, gunakan signing yang sesuai dan unggah melalui Organizer. EAS Build merupakan pilihan bila build dikerjakan di macOS jarak jauh.
5. Putuskan jaringan dan matikan Metro. Pada instalasi baru, buka aplikasi dari ikon, buat dompet awal dan catat pengeluaran Rp25.000. Tutup paksa, buka kembali dan cocokkan saldo serta riwayat. Uji migrasi dengan aplikasi versi sebelumnya dan salinan data pengujian.

Repositori tidak memuat sertifikat, provisioning profile, akun Apple atau kunci distribusi. Verifikasi Face ID memerlukan iPhone yang mendukung dan integrasi alur penguncian pada fase berikutnya. Ekspor iOS dari Linux menghasilkan bundel JS/Hermes dan aset; instalasi, signing dan perilaku native perlu dicatat setelah pengujian terpisah.

## Verifikasi perangkat untuk Fase 3

Ekspor Hermes Fase 3D berhasil di Linux. Pada build Release di iPhone, migrasikan buku sintetis v4 yang sudah berisi anggaran, alokasi dan pembayaran. Uji jadwal manual dan otomatis dalam mode pesawat. Tutup paksa saat memproses cicilan, buka lagi dan cocokkan jumlah kejadian, saldo, sisa pokok serta transaksi bunga. Ulangi setelah perangkat terkunci, kembali aktif, melintasi tengah malam WIB dan melampaui tujuh hari tunggakan. Periksa keterbacaan kalender dengan VoiceOver. Catat model, versi iOS dan hasil sebelum menyatakan kesiapan rilis.

Fase ini memakai pengingat di dalam aplikasi dan tidak menjadwalkan pembayaran di latar belakang. Jika notifikasi sistem ditambahkan, uji izin ditolak/diterima, batas jumlah jadwal, perubahan zona waktu dan pembatalan sesudah jeda atau arsip pada perangkat fisik.

## Menguji PIN pada iPhone

Gunakan build pengembangan atau Release yang menyertakan modul Expo lokal `modules/pin-kdf`. Perubahan ini memerlukan kompilasi native di Xcode. Expo Go tidak menyertakan modul tersebut. Modul memakai PBKDF2-HMAC-SHA-256 CommonCrypto pada fungsi native asinkron. Salt 128 bit berasal dari generator acak sistem melalui Expo Crypto. SecureStore menyimpan versi, salt, pemeriksa 256 bit, jumlah kegagalan, dan waktu berakhirnya jeda dalam satu item Keychain `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Penanda aktivasi tanpa rahasia berada di penyimpanan preferensi SQLite terpisah dari buku. Kegagalan membaca kredensial atau hilangnya pemeriksa saat penanda aktif membuat buku tetap terkunci.

1. Dengan buku sintetis berisi data lama, aktifkan PIN enam digit, termasuk PIN yang diawali nol. Tutup aplikasi sepenuhnya. Buka tautan `keuanganpribadi://riwayat` dan pastikan layar PIN muncul sebelum isi buku. Periksa bahwa PIN benar membuka riwayat tujuan.
2. Masukkan PIN salah dan ulangi setelah setiap jeda. Jeda awal 1, 2, 4 dan 8 detik. Kegagalan kelima memberi blokir 60 detik, kemudian berlipat hingga maksimum 15 menit. Tutup paksa saat verifikasi dan selama blokir. Periksa bahwa sisa waktu berlaku setelah dibuka ulang, termasuk dalam mode pesawat. Waktu berakhir memakai jam lokal perangkat. Verifikasi yang berhasil menghapus hitungan kegagalan.
3. Periksa perubahan dan penonaktifan PIN, termasuk penolakan PIN lama setelah penggantian. Pastikan saldo serta riwayat tetap sama. Ukur durasi derivasi pada iPhone tertua yang didukung.
4. Periksa Keychain ketika perangkat terkunci dan setelah dibuka kembali. Jika akses penyimpanan gagal, aplikasi menawarkan percobaan ulang pemeriksaan. Mulai Fase 4A.2, durasi sesi yang sudah dibuka mengikuti pengaturan kunci otomatis.

PIN melindungi akses melalui aplikasi. Berkas buku tetap memakai format SQLite v5 yang ada. Tidak tersedia kode induk atau reset untuk memperoleh akses ke buku ketika PIN terlupa. Instalasi ulang berisiko menghapus buku dan kredensial Keychain dapat bertahan. Pratinjau browser memakai Web Crypto dan penyimpanan lokal untuk pengujian antarmuka saja.

## Face ID, kunci sesi, dan pratinjau aplikasi

Di Profil → Keamanan PIN, aktifkan Face ID memakai PIN saat ini dan konfirmasikan permintaan sistem. Aplikasi memakai pendaftaran wajah yang telah dibuat di Pengaturan iOS. Expo Local Authentication memeriksa kemampuan perangkat. Satu pembacaan Keychain dengan `requireAuthentication` dan `biometryCurrentSet` membuktikan identitas. Mengubah pendaftaran wajah membatalkan akses ke bukti lama. Membuka dengan Face ID selalu memerlukan ketukan pengguna. Jika dibatalkan, ditolak, atau tidak tersedia, gunakan PIN. Masa blokir PIN juga berlaku bagi Face ID.

Pilih kunci segera (bawaan), 1, 5, atau 15 menit sejak aplikasi meninggalkan keadaan aktif. Tombol Kunci sekarang mengakhiri sesi. Sesi tetap berada dalam memori dan peluncuran dingin selalu memeriksa PIN aktif. Layar keuangan dilepas saat aplikasi tidak aktif sehingga draf formulir yang belum disimpan dapat hilang. UIKit memasang penutup buram ketika aplikasi meninggalkan keadaan aktif. Sesudah kembali, penutup menunggu pemeriksaan gerbang React dan nomor transisi yang masih berlaku.

Uji pada build native baru di iPhone Face ID: izin ditolak, pembatalan, wajah tidak cocok, perubahan pendaftaran wajah, PIN diblokir, perpindahan aplikasi saat prompt, tutup paksa dan tautan langsung. Rekam transisi pemilih aplikasi dengan saldo sintetis untuk memeriksa seluruh frame serta batas waktu saat perangkat tidur. Browser hanya menguji alur sesi dan PIN.

## Memeriksa ekspor cadangan di iPhone

Bangun ulang modul native. Gunakan buku sintetis yang mencakup arsip, anggaran, alokasi, cicilan dan kejadian berulang. Dari Profil, buat cadangan dengan frasa yang mencakup karakter Unicode, masukkan PIN saat ini, lalu pilih Simpan ke File. Periksa berkas di luar aplikasi terhadap spesifikasi format v1. Ulangi dengan pembatalan lembar berbagi, penguncian saat derivasi dan penutupan paksa saat berkas sementara tersedia. Setelah buka ulang, periksa direktori sementara dan pastikan buku asli tetap utuh. [Format cadangan](BACKUP.md)

## Gerbang verifikasi perangkat setelah audit 4D

Gunakan build Release dengan buku sintetis, PIN aktif, transaksi berulang, dan dua buku dengan saldo berbeda.

1. Ulangi matriks PIN, Face ID dan snapshot pemilih aplikasi di atas. Buka tautan langsung ke cadangan, CSV dan PDF setelah peluncuran dingin. Periksa jeda yang tersisa setelah tutup paksa.
2. Periksa atribut Data Protection pada keuangan.db dan setiap berkas WAL, SHM atau jurnal yang dibuat saat menulis. Catat perilaku sebelum buka kunci pertama, sesudah penguncian ulang dan saat membuat cadangan sistem. Catat versi iOS, build dan hasil aktual.
3. Dalam mode pesawat, simpan .kpc melalui File, buka dari pemilih dokumen, cocokkan pratinjau dan verifikasi pengaman buku tujuan. Hentikan proses saat penulisan. Setelah buka ulang periksa revisi, saldo, relasi historis dan identitas kejadian jadwal.
4. Unduh atau bagikan CSV dan PDF dengan PIN benar. Ulangi dengan PIN salah, pembatalan lembar berbagi, penguncian dan penghentian paksa. Periksa direktori sementara setelah buka ulang. Verifikasi berkas yang berhasil disimpan melalui File. PDF menggunakan DM Sans tertanam dan menampilkan tanda tanya untuk glif yang tidak dicakup, termasuk sebagian emoji.

Ekspor bundel Hermes pada Linux memeriksa pemaketan JavaScript. Kompilasi Swift, Keychain perangkat, kelas proteksi berkas, snapshot sistem dan integrasi File memerlukan build native.

## Verifikasi perangkat untuk Fase 5

Pada build Release dengan SDK Foundation Models dan compiler Swift yang didukung, buka tautan `keuanganpribadi://asisten` dengan PIN aktif. Uji peluncuran dingin di mode pesawat, masukkan PIN, buat draf sintetis, pindah ke latar belakang, lalu buka kunci kembali. Periksa destinasi asisten, draf kosong, perlindungan pemilih aplikasi, serta pembatalan saat penyimpanan SQLite atau inferensi sedang berjalan.

Catat perangkat, versi iOS, status Apple Intelligence dan hasil pemeriksaan id-ID. Uji jalur aturan pada perangkat yang tidak memenuhi syarat. Pada perangkat yang mendukung locale, periksa generasi terstruktur, penolakan model, pembatalan dan sesi baru. Ukur latensi dingin dan hangat, memori puncak serta dampak termal untuk 1.000 dan 10.000 transaksi sintetis. Ekspor Hermes dan pengujian adaptor tiruan di Linux belum memverifikasi kompilasi Swift, generasi model, maupun perilaku iOS fisik.

## Daftar uji aksesibilitas pada iPhone fisik · Fase 6B.2

Gunakan build Release dengan buku sintetis, PIN aktif, nominal panjang, anggaran mendekati atau melebihi batas, dan setidaknya 1.000 transaksi. Catat model, versi iOS, ukuran teks, orientasi, versi build, langkah uji, dan hasil. Chromium memeriksa geometri, semantik ARIA, dan navigasi papan ketik pada empat ukuran layar. Pemeriksaan berikut masih menunggu perangkat.

- [ ] **VoiceOver.** Geser dan gunakan rotor untuk menelusuri judul, saldo, pemasukan, pengeluaran dan navigasi. Periksa pengucapan jenis transaksi, nominal dan tanggal. Pastikan diagram dekoratif dilewati, sementara baris kategori dan tren membawa pengguna ke riwayat yang sesuai. Dengarkan nama dan persen aktual pada indikator anggaran dan tabungan, termasuk di atas 100%.
- [ ] **Fokus dan daftar panjang.** Buka pemilih kategori, telusuri daftar, pilih nilai, lalu tutup melalui pilihan, tombol Tutup dan gestur escape VoiceOver. Periksa pengumuman nilai dan fokus kembali. Geser melintasi beberapa jendela riwayat, cari transaksi lama, buka detail dan kembali. Cocokkan entri, urutan, dan filter. Ulangi dengan papan ketik eksternal dan Full Keyboard Access.
- [ ] **Dynamic Type.** Uji setelan bawaan, ukuran terbesar standar, dan ukuran terbesar aksesibilitas. Periksa Beranda, riwayat, Kalender, Statistik, formulir dan layar PIN. Pastikan saldo panjang, label kategori, persentase, tanggal dan tombol utama tetap terbaca serta dapat dicapai dengan gulir.
- [ ] **Safe area dan papan ketik.** Uji potret serta lanskap pada iPhone dengan inset layar dan indikator Home. Periksa bilah navigasi, tombol kembali, lembar pilihan, PIN dan formulir saat papan ketik numerik maupun biasa terbuka. Gulir hingga aksi Simpan, pilih kategori saat kolom Cari aktif, tutup lembar dan lanjutkan pengisian.
- [ ] **Liquid Glass dan preferensi.** Pada iOS yang mendukung Liquid Glass, uji kondisi bawaan lalu aktifkan Reduce Motion dan Reduce Transparency secara terpisah dan bersamaan. Kembali ke aplikasi dan periksa fallback solid serta keterbacaan teks dan penanda aktif. Ulangi pada iOS tanpa dukungan efek. Periksa navigasi setelah preferensi berubah.
- [ ] **Privasi saat terkunci.** Kunci ketika riwayat atau lembar pilihan aktif, pindah ke pemilih aplikasi, dan buka tautan langsung saat peluncuran dingin. Pastikan VoiceOver dan Full Keyboard Access hanya menjangkau kontrol layar PIN. Setelah buka kunci, periksa fokus dan pembacaan destinasi.
