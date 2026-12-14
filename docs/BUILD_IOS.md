# Build dan uji iOS

Proyek memakai Expo SDK 58, React Native 0.88 dan Node 24 LTS. JavaScript, ekspor web, pengujian SQLite dalam memori, dan bundling Hermes untuk iOS dapat dilakukan di Linux. Kompilasi native membutuhkan macOS dengan Xcode, iOS SDK dan CocoaPods yang kompatibel dengan SDK Expo pilihan.

Untuk build Simulator Release khusus showcase, gunakan profil di `src/showcase/eas.json` dari direktori `src/showcase`. Profil pada panduan di bawah berlaku untuk aplikasi produksi. [Panduan showcase](UI_SHOWCASE.md#profil-ios-simulator-release)

## Release EAS Cloud dari Windows

Nama aplikasi **Keuangan Pribadi**, bundle identifier `com.ramadhan797.personalfinance`, dan skema `keuanganpribadi` berada di `app.json`. EAS menghasilkan proyek iOS dari konfigurasi ini. Ikon RGB 1024 × 1024 dan logo peluncuran transparan bersumber dari `assets/brand/`. Storyboard menempatkan logo emas di tengah latar `#141326`.

| Profil EAS | Artefak dan penggunaan | Prasyarat |
| --- | --- | --- |
| `release-simulator` | Aplikasi Release untuk Simulator iOS pada Mac | Proyek Expo tertaut, akses EAS Build dan kuota |
| `internal` | IPA Release ad hoc untuk iPhone terdaftar | Apple Developer Program, sertifikat distribusi, profil ad hoc yang mencakup UDID perangkat |
| `production` | IPA Release untuk distribusi App Store | Tim Apple, App ID eksplisit dan profil distribusi App Store untuk bundle ID tersebut |

**Toolchain.** Expo SDK 58 mensyaratkan Xcode 26.4 atau lebih baru, menargetkan iOS 16.4 ke atas, dan mendukung Node mulai 22.13.x. Pada audit 13 Desember 2026, alias `sdk-58` dan `latest` mengarah ke Xcode 27.1 RC (27A9275). Ketiga profil Release menetapkan image stabil `macos-tahoe-26.6-xcode-27.2`. Expo mencantumkan macOS 26.6.2, Xcode 27.2 (27B52) dan CocoaPods 1.17.0 untuk image ini. Apple mencantumkan Swift 6.4 dengan mode bahasa Swift 5 dan 6. Profil tetap memakai Node 24.22.3 sesuai proyek dan EAS CLI 28.2.0. Cocokkan versi aktual dengan log worker saat build pertama. [SDK Expo](https://docs.expo.dev/versions/v58.0.0/) · [Image EAS](https://docs.expo.dev/build-reference/infrastructure/) · [Matriks Xcode dan Swift](https://developer.apple.com/support/xcode/)

### Persiapan PowerShell dan penautan proyek

Jalankan dari checkout repositori dengan Git dan Node 24.22.3. Pemilik perlu akun Expo dengan akses ke proyek, hak menjalankan EAS Build, dan kuota yang tersedia. Login EAS membuka browser untuk autentikasi akun.

```powershell
git status --short --branch
git switch feat/ios-polish
git pull --ff-only origin feat/ios-polish
node --version
npm ci
npx expo install --check
npx --yes eas-cli@28.2.0 login
npx --yes eas-cli@28.2.0 whoami
```

Repo belum memuat `extra.eas.projectId`. Ambil UUID proyek yang sudah ada dari dasbor Expo dan pastikan akun pemiliknya benar. Jika belum ada proyek, pemilik perlu menyetujui pembuatannya dan memilih akun atau organisasi yang akan memilikinya sebelum melanjutkan. Pada checkout yang sudah tertaut, jalankan hanya `project:info` dan cocokkan UUID beserta pemilik. [Persiapan Expo Build](https://docs.expo.dev/build/setup/)

```powershell
$projectId = Read-Host 'UUID proyek Expo yang sudah ada'
npx --yes eas-cli@28.2.0 init --id $projectId --non-interactive
npx --yes eas-cli@28.2.0 project:info
git diff -- app.json
```

Periksa bahwa tautan menunjuk ke proyek yang dimaksud dan identitas iOS tetap sesuai. UUID proyek boleh dicatat di konfigurasi Git setelah diverifikasi. Simpan sertifikat dan provisioning profile di pengelola kredensial yang disetujui tim. Masukkan password dan kode 2FA hanya di prompt resmi pada perangkat pemilik.

### Build pertama setelah otorisasi pemilik

**Simulator.** Gunakan profil `release-simulator` untuk memeriksa prebuild, instalasi pod dan kompilasi Release. Profil ini melewati signing perangkat dan dapat memakai akun Expo tanpa keanggotaan Apple Developer. Perintah mengunggah sumber proyek dan memakai kuota EAS. Unduh artefaknya dari halaman build dan jalankan di Simulator Xcode pada Mac. [Build simulator iOS](https://docs.expo.dev/build-reference/simulators/)

```powershell
npx --yes eas-cli@28.2.0 build --platform ios --profile release-simulator --non-interactive
```

**Distribusi internal.** Siapkan keanggotaan Apple Developer Program aktif, tim dengan akses Certificates, Identifiers & Profiles, App ID untuk `com.ramadhan797.personalfinance`, sertifikat Apple Distribution yang berlaku, dan profil ad hoc yang berisi UDID iPhone sasaran. Untuk akun Apple individual, Account Holder yang dapat membuat kredensial. Untuk organisasi, gunakan peran yang diizinkan tim. [Peran Apple Developer](https://docs.expo.dev/app-signing/apple-developer-program-roles-and-permissions/) · [Kredensial terkelola Expo](https://docs.expo.dev/app-signing/managed-credentials/)

Jika UDID belum terdaftar, jalankan `device:create` dengan persetujuan pemilik. CLI dapat meminta pilihan tim dan metode pendaftaran, seperti membuka tautan atau QR di iPhone. Pada build interaktif pertama, EAS dapat meminta login Apple dan verifikasi 2FA, pemilihan tim, registrasi App ID, pilihan perangkat, serta pemakaian ulang atau pembuatan sertifikat dan provisioning profile. Setujui pembuatan atau pembaruan signing hanya jika pemilik sudah mengotorisasinya. [Distribusi internal](https://docs.expo.dev/build/internal-distribution/)

```powershell
npx --yes eas-cli@28.2.0 device:create
npx --yes eas-cli@28.2.0 device:list
```

Jalankan build interaktif berikut untuk penyiapan signing yang sudah diotorisasi.

```powershell
npx --yes eas-cli@28.2.0 build --platform ios --profile internal
```

Bila EAS sudah menyimpan kredensial valid dan profil ad hoc sudah mencakup semua UDID sasaran, gunakan bentuk berikut. Mode ini memakai ulang profil yang berlaku sehingga penambahan perangkat ke daftar EAS saja belum membuatnya dapat memasang IPA lama. [Provisioning ad hoc di EAS](https://docs.expo.dev/build/internal-distribution/)

```powershell
npx --yes eas-cli@28.2.0 build --platform ios --profile internal --non-interactive
```

Pantau build dan, sesudah berhasil, buka tautan instalasi internal hanya pada iPhone yang tercakup di profil. Expo dapat menyediakan URL distribusi internal yang dapat diakses siapa pun yang memegang tautan. Atur pembatasan akses di pengaturan proyek sesuai kebutuhan tim. [Akses build internal](https://docs.expo.dev/build/internal-distribution/)

```powershell
npx --yes eas-cli@28.2.0 build:list --platform ios --limit 5
```

### Hasil inspeksi native dan batas verifikasi

- Prebuild iOS berjalan di salinan terisolasi dengan template SDK terpasang dan `--no-install`. Proyek berisi SceneDelegate, Podfile dengan target 16.4, Info.plist dengan skema URL dan alasan Face ID berbahasa Indonesia, katalog ikon, serta storyboard peluncuran. Tiga profil lolos validasi dan pewarisan konfigurasi oleh pustaka EAS CLI.
- Autolinking Apple menemukan 21 paket tanpa duplikat terlapor. Provider terarah memuat `PinKdfModule` serta `AssistantCapabilityModule` dari framework statis lokal, berikut SecureStore, autentikasi lokal, font, glass dan splash. Target aplikasi memakai mode Swift 5. Pod lokal mendeklarasikan `swift_version = '5.9'` seperti beberapa pod SDK, sedangkan ExpoModulesCore mendeklarasikan 6.0. Pada Linux, perintah pembuatan provider **lengkap** berhenti karena autolinker SDK ini hanya menjalankan pemindaian kelas makro Apple di Darwin. Pemindaian langsung menemukan `SQLiteModule`. Periksa provider lengkap (termasuk ExpoSQLite dan ExpoModulesCore), instalasi pod, kompilasi Swift, serta link Release pada macOS.
- Foundation Models memerlukan SDK yang dapat mengimpor framework, compiler minimal 6.2, iOS 26+, model yang tersedia dan dukungan bahasa `id-ID`. Uji jalur aturan pada perangkat tanpa kemampuan itu. Komponen Glass memeriksa `isLiquidGlassAvailable`, `isGlassEffectAPIAvailable` serta preferensi aksesibilitas. Periksa kedua jalur pada perangkat.
- Ekspor iOS menghasilkan bytecode Hermes dan metadata aset. Ketiga TTF DM Sans Regular, DM Sans Bold dan Syne Bold cocok byte per byte dengan sumber di keluaran ekspor iOS maupun `export:embed`. Pembaruan OTA dinonaktifkan pada konfigurasi native hasil prebuild. Setelah memasang build Release, matikan Metro dan aktifkan mode pesawat **sebelum pembukaan pertama**. Periksa ikon, perpindahan splash ke onboarding atau PIN, tipografi, pembuatan dompet, penulisan SQLite dan pembukaan kembali.
- Manifest privasi aplikasi menyatakan alasan `35F9.1` untuk `systemUptime` yang mengukur durasi sejak aplikasi meninggalkan keadaan aktif. Manifest hasil prebuild menyatakan tracking nonaktif. Agregasi manifest dependensi aktif di Podfile. Tinjau laporan privasi arsip dan seluruh required-reason API setelah instalasi pods. Tim distribusi perlu menilai deklarasi ekspor kriptografi untuk cadangan AES-256-GCM sebelum rilis. [Manifest privasi Apple](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files) · [Kepatuhan ekspor](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/)

Untuk build pertama, periksa log instalasi pods dan kompilasi `PinKdf`. Swift 6.4 akan mengompilasi cabang Foundation Models yang dilindungi pemeriksaan compiler, termasuk ekspansi makro `@Generable` dan pemanggilan API generasi. Pemeriksaan model dan locale berlaku saat aplikasi berjalan. Pada Simulator, buka buku sintetis, uji migrasi SQLite v5, satu transaksi, pembukaan ulang luring dan jalur aturan ketika model tidak tersedia. Setelah itu, gunakan iPhone untuk menguji kondisi Apple Intelligence, Keychain/Face ID, serta Liquid Glass dan fallback aksesibilitas. Kompatibilitas dokumentasi image tidak membuktikan keberhasilan kompilasi atau perilaku perangkat.

### Risiko SQLite dan cadangan sistem

Buku SQLite v5 dibuka pada lokasi default Expo `Documents/SQLite/keuangan.db`. Aplikasi tidak mengonfigurasi SQLCipher, kunci basis data, kelas Data Protection khusus untuk buku atau pengecualian dari cadangan sistem. PIN membatasi rute aplikasi dan kredensial Keychain menggunakan akses khusus perangkat. Siapa pun yang memperoleh salinan berkas SQLite yang dapat dibaca dapat mengakses isi buku. Jurnal, WAL dan SHM, bila terbentuk, juga dapat memuat data atau metadata keuangan. Perlindungan efektif bergantung pada konfigurasi iOS, perangkat dan keadaan kuncinya.

Direktori Documents berpotensi disertakan dalam cadangan iCloud atau Finder. Cadangan sistem berjalan terpisah dari ekspor `.kpc` yang memakai frasa sandi. Pada pemulihan ke perangkat lain, buku dan penanda PIN dapat terbawa sedangkan kredensial Keychain khusus perangkat tidak ikut berpindah. Ekspor native sementara memakai penulisan atomik dengan `.completeFileProtection`; CSV/PDF yang disimpan pengguna tetap berupa laporan terbaca. [Perlindungan data Apple](https://support.apple.com/guide/security/data-protection-overview-secf6276da8a/web) · [Pengecualian cadangan](https://developer.apple.com/documentation/foundation/urlresourcevalues/isexcludedfrombackup)

Pada build pengujian dengan buku sintetis, catat `PRAGMA journal_mode` dan periksa direktori, buku, basis preferensi serta sidecar yang benar-benar muncul setelah transaksi. Baca `FileManager.attributesOfItem(atPath:)` untuk `.protectionKey` dan `URLResourceValues.isExcludedFromBackup` untuk URL yang bersangkutan. Periksa keterbacaan sebelum buka kunci pertama, sesudah buka kunci, dan setelah perangkat dikunci kembali. Uji pemulihan cadangan iCloud dan Finder (terenkripsi dan, bila tersedia, tanpa enkripsi), perilaku PIN tujuan dan penghapusan berkas ekspor sementara setelah proses terhenti. Catat hasil sebelum menentukan kebijakan proteksi dan pengecualian backup untuk instalasi lama. Info.plist hasil prebuild tidak mengaktifkan berbagi direktori Documents melalui Files.

## Pengembangan dan build lokal

1. Pada Mac, pilih versi Xcode yang mendukung SDK 58 dan perangkat sasaran. Jalankan npm ci di akar repositori.
2. Jalankan npx expo run:ios untuk membuat proyek native dari app.json, memasang pods dan menjalankan simulator. Untuk iPhone terhubung, tambahkan --device dan pilih tim penandatanganan di Xcode.
3. Bundle ID awal adalah com.ramadhan797.personalfinance. Pastikan ketersediaannya pada tim Apple yang dipakai sebelum distribusi. Simpan konfigurasi proyek di app.json agar hasil prebuild dapat dibuat kembali.
4. Jalankan npx expo run:ios --configuration Release --device untuk menguji build yang memuat bundel JS dan font secara lokal. Untuk TestFlight, arsipkan skema Release melalui Xcode, gunakan signing yang sesuai dan unggah melalui Organizer. EAS Build merupakan pilihan bila build dikerjakan di macOS jarak jauh.
5. Putuskan jaringan dan matikan Metro. Pada instalasi baru, buka aplikasi dari ikon, buat dompet awal dan catat pengeluaran Rp25.000. Tutup paksa, buka kembali dan cocokkan saldo serta riwayat. Uji migrasi dengan aplikasi versi sebelumnya dan salinan data pengujian.

Repositori tidak memuat sertifikat, provisioning profile, akun Apple atau kunci distribusi. Verifikasi Face ID dan alur penguncian memerlukan iPhone yang mendukung. Ekspor iOS dari Linux menghasilkan bundel JS/Hermes dan aset; instalasi, signing dan perilaku native perlu dicatat setelah pengujian terpisah.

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
