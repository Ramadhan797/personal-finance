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
