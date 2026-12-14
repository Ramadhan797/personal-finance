# Showcase komponen Apple-native

Showcase berada di `src/showcase`, proyek Expo dengan app root dan bundle identifier sendiri. Ekspor web dipasang di `/showcase/`. Rute demonstrasi tidak ikut dalam navigator atau bundel produksi. Buku contoh berasal dari konstanta Rupiah dan semua perubahan kontrol disimpan dalam memori. Showcase tidak membuka buku transaksi, penyimpanan keamanan, atau preferensi produksi.

## Financuy — Hybrid Premium Fintech

Buka **Financuy — Hybrid Premium Fintech** dari Ringkasan showcase atau buka langsung `/showcase/hybrid-premium`. Dashboard memakai satu buku contoh rupiah untuk Desember 2026. Tombol mata mengatur visibilitas saldo utama. Ketuk batang grafik atau pilih hari dengan papan ketik di web untuk melihat jumlah harian. Empat pintasan dock menggulir ke bagian dalam dashboard. Tombol kisi membuka kembali perbandingan komponen.

Palet hijau pinus dan aksen limau merupakan rancangan Financuy. Kontur pada kartu saldo digambar di kode. Skala spasi, sasaran sentuh dan gaya angka tabular mengacu pada token Apple Glass 3.2. SF Pro dan SF Symbols dipakai di iOS. Browser memakai Inter Variable dan ikon SVG. Dock memakai `GlassView` jika kedua pemeriksaan API lulus serta pengaturan Kurangi Transparansi dan Kurangi Gerakan mengizinkan. Fallback dock solid mengikuti tema. Konten gulir berhenti di atas dock dan inset perangkat diterapkan oleh rute ini.

Tangkapan Chromium 390 × 844 menunjukkan tata letak web. Tampilan Liquid Glass, inset perangkat, Dynamic Type dan VoiceOver masih perlu diperiksa di iOS. Ekspor bundle JavaScript iOS memeriksa resolusi modul untuk platform tersebut.

| Bagian | Terang | Midnight Dark |
| --- | --- | --- |
| Ringkasan | [Terang](media/ui-showcase/hybrid/ringkasan-light.png) | [Midnight Dark](media/ui-showcase/hybrid/ringkasan-dark.png) |
| Aktivitas setelah digulir | [Terang](media/ui-showcase/hybrid/aktivitas-light.png) | [Midnight Dark](media/ui-showcase/hybrid/aktivitas-dark.png) |

Gunakan fallback HTML yang sama dengan rute showcase lain. Uji ulang hasil ekspor yang disajikan di prefiks `/showcase/` melalui `python tests/browser/hybrid_dashboard.py --url http://127.0.0.1:3866/showcase/hybrid-premium`.

## Yang bisa dibandingkan

| Tab | Contoh Apple Glass 3.2 | Usulan iOS | Padanan browser |
| --- | --- | --- | --- |
| Ringkasan | Saldo tabular, kartu frosted, batang pengeluaran dan dock dengan aksi terpisah. | `NativeTabs` dari `expo-router/native-tabs`; material `GlassView` bila didukung; teks SwiftUI dengan `monospacedDigit`; `Chart` dengan batang membulat. Pemilih hari terpisah memperbarui sorotan dan nilai persis. | Dock interaktif dengan URL masing-masing tab, CSS backdrop blur dengan fallback solid, dan batang yang bisa dipilih dengan mouse atau keyboard. |
| Kontrol | Tombol utama dan sekunder, kontrol glass, serta pilihan periode custom. | SwiftUI `Button` dengan gaya bordered, borderedProminent, glass, dan glassProminent, serta `Picker` dengan gaya segmented. | Tombol dan segmen bergaya serupa, serta material regular dan prominent yang disimulasikan CSS. |
| Daftar | Baris seperti Beranda dengan ikon kategori dan nilai Rupiah. | SwiftUI `List` inset grouped, `Section`, dan `Image` dengan SF Symbols. | Daftar berkelompok dengan SVG dari ikon aplikasi dan nilai seleksi yang sama. |
| Formulir | Bidang, pemilih pilihan, dan lembar bawah seperti kontrol aplikasi. | SwiftUI `TextField`, `Menu`, dan `BottomSheet` dengan detent medium/large serta indikator tarik. | Input dan menu interaktif, serta dialog dengan kontrol perluas, perkecil, dan tutup. |

Kontrol berpasangan berbagi data dan pilihan dalam tab agar perbedaan bentuk mudah dibandingkan. Tema Terang atau Gelap dapat dipilih di setiap tab. Browser memuat Inter Variable dari aset lokal. iOS memakai font sistem. Jika Liquid Glass tidak didukung atau preferensi Reduce Transparency/Reduce Motion aktif, kontrol SwiftUI memakai gaya solid. iOS memakai API native yang ada di paket terpasang. Hasil visual, interaksi dan aksesibilitas native masih perlu ditinjau di iPhone. Referensi Apple berasal dari panduan resmi, sementara file Figma contoh memiliki asal kit yang belum terverifikasi. [Audit referensi dan API](APPLE_UI_REFERENCE.md)

## Menjalankan dengan dependensi repositori

Jalankan `npm ci` dari akar repositori. Showcase adalah npm workspace dengan dependensi langsung dan satu `package-lock.json` di akar. Siapkan font web dari akar, lalu jalankan Expo dari direktori showcase agar rute dan konfigurasi aplikasi yang benar dipakai.

```sh
npm ci
node src/showcase/prepare-web.mjs
cd src/showcase
node ../../node_modules/expo/bin/cli start --go
node ../../node_modules/expo/bin/cli export --platform web --output-dir dist
```

Hasil ekspor web dilayani pada prefiks `/showcase/`. Permintaan langsung ke `/showcase/controls`, `/showcase/lists`, dan `/showcase/form` perlu fallback ke HTML showcase, termasuk saat reload. Aset di bawah `/showcase/` independen dari aset web produksi.

## Profil iOS Simulator Release

`src/showcase/eas.json` menyediakan `showcase-simulator` untuk bundle ID `com.ramadhan797.personalfinance.showcase`. Profil memilih Xcode 27.2, Node 24.22.3, `ios.simulator: true`, dan `buildConfiguration: Release`. Jalankan EAS CLI dari `src/showcase` di dalam checkout repositori lengkap. EAS mengarsipkan akar Git sehingga lockfile workspace, sumber bersama di `src`, aset, dan font web tetap tersedia. Proyek native dihasilkan lewat prebuild. [Profil showcase](../src/showcase/eas.json) · [Expo Build untuk monorepo](https://docs.expo.dev/build-reference/build-with-monorepos/)

Validasi lokal pada salinan yang boleh dibuang dimulai dari akar checkout.

```sh
npm ci
node src/showcase/prepare-web.mjs
cd src/showcase
node ../../node_modules/expo/bin/cli config --type public
node ../../node_modules/expo/bin/cli export --platform web --output-dir dist/web
node ../../node_modules/expo/bin/cli export --platform ios --output-dir dist/ios-js
node ../../node_modules/expo/bin/cli prebuild --platform ios --no-install
```

Setelah pemilik menyetujui penautan, gunakan akun yang berhak mengakses proyek Expo terpisah untuk showcase. Periksa `whoami` dan `project:info` dari `src/showcase`. Untuk preview browser lewat Expo Simulators, cek `simulator:availability --json` pada proyek yang sudah tertaut. Build unsigned untuk simulator boleh dimulai setelah izin eksplisit pemilik.

```sh
cd src/showcase
npx --yes eas-cli@28.3.1 whoami
npx --yes eas-cli@28.3.1 project:info
npx --yes eas-cli@28.3.1 simulator:availability --json
npx --yes eas-cli@28.3.1 build --platform ios --profile showcase-simulator --non-interactive
```

Expo Cloud masih memerlukan tautan proyek dan otorisasi pemilik. Prebuild dan bundel Hermes di Linux memverifikasi pembuatan proyek Xcode dan resolusi JavaScript. Pemasangan pods, kompilasi Xcode, dan render native masih perlu diperiksa pada build pertama. Pilih runtime iOS 26 atau lebih baru untuk menilai Liquid Glass. [Build simulator iOS](https://docs.expo.dev/build-reference/simulators/) · [Preview tanpa Mac](https://docs.expo.dev/eas/simulators/how-to/work-without-a-mac/)

## Tangkapan layar Chromium

| Komponen | Terang | Gelap |
| --- | --- | --- |
| Ringkasan | [Saldo, tren dan dock](media/ui-showcase/ringkasan-terang.png) | [Saldo, tren dan dock](media/ui-showcase/ringkasan-gelap.png) |
| Kontrol | [Tombol, material dan segmen](media/ui-showcase/kontrol-terang.png) | [Tombol, material dan segmen](media/ui-showcase/kontrol-gelap.png) |

## Diagnostik fidelitas web

Halaman `/showcase/diagnostics/` membandingkan `Button` dan `HomeRow` produksi dengan segmen, grup inset, serta dock regular dan kontrol prominen yang dibuat khusus untuk simulasi browser. Sampel nominal ringkas menguji skala 19 px/600 dan 22 px/700. Keduanya memakai Inter Variable yang dikonfirmasi dari font perender Chromium. Nilai ini milik sampel diagnostik dan tidak menjadi ukuran saldo Beranda.

Pada checkpoint `8f4ab13`, `proposed.tsx` memakai `SampleGlassButtons` yang sama untuk kedua kolom. Sampel web lain menggunakan variasi ukuran, lebar batang, radius, atau susunan dari contoh bersama. Halaman diagnostik menambahkan pembanding yang independen dengan motif kontras yang lewat di bawah bilah tetap, pembanding solid, sakelar blur dan panel `getComputedStyle`. Halaman ini terpisah dari desain produksi.

| Yang terukur di Chromium | Hasil |
| --- | --- |
| Kaca regular | `blur(16px) saturate(1.2)` |
| Kaca prominen | `blur(24px) saturate(1.55)` |
| Kontrol solid, blur mati dan Reduce Transparency | `none` |
| Gulir di dalam panel | Motif dan piksel di area kaca berubah, sementara posisi panel kontrol tetap |
| Batas atas dan bawah | Panduan simulasi 44 dan 34 px pada viewport tetap 390 × 844 |

Tangkapan layar di bawah berasal dari viewport 390 × 844 tanpa memperbesar tinggi. Shot gulir dibuat setelah menggulir motif, dan shot CSS dibuat setelah menggulir halaman ke panel pengukuran. Tangkapan lama pada bagian sebelumnya adalah gambar panjang dari layout showcase saat itu.

| Diagnostik | Terang | Gelap |
| --- | --- | --- |
| Perbandingan awal | [Terang](media/ui-showcase/diagnostics/diagnostik-light.png) | [Gelap](media/ui-showcase/diagnostics/diagnostik-dark.png) |
| Motif setelah gulir | [Terang](media/ui-showcase/diagnostics/gulir-light.png) | [Gelap](media/ui-showcase/diagnostics/gulir-dark.png) |
| Panel CSS terhitung | [Terang](media/ui-showcase/diagnostics/css-light.png) | [Gelap](media/ui-showcase/diagnostics/css-dark.png) |

NativeTabs, material sistem yang mengikuti konten, efek saat menekan, ukuran dan perilaku kontrol SwiftUI, detent sheet, inset perangkat, SF Symbols, Dynamic Type dan VoiceOver masih memerlukan build iOS dan pengujian perangkat. Parameter CSS di atas tidak mengukur refraksi atau komposisi Liquid Glass native.
