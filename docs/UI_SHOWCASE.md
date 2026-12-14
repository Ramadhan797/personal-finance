# Showcase komponen Apple-native

Showcase berada di `src/showcase`, proyek Expo dengan app root dan bundle identifier sendiri. Ekspor web dipasang di `/showcase/`. Rute demonstrasi tidak ikut dalam navigator atau bundel produksi. Buku contoh berasal dari konstanta Rupiah dan semua perubahan kontrol disimpan dalam memori. Showcase tidak membuka buku transaksi, penyimpanan keamanan, atau preferensi produksi.

## Yang bisa dibandingkan

| Tab | Contoh Apple Glass 3.2 | Usulan iOS | Padanan browser |
| --- | --- | --- | --- |
| Ringkasan | Saldo tabular, kartu frosted, batang pengeluaran dan dock dengan aksi terpisah. | `NativeTabs` dari `expo-router/native-tabs`; material `GlassView` bila didukung; teks SwiftUI dengan `monospacedDigit`; `Chart` dengan batang membulat. Pemilih hari terpisah memperbarui sorotan dan nilai persis. | Dock interaktif dengan URL masing-masing tab, CSS backdrop blur dengan fallback solid, dan batang yang bisa dipilih dengan mouse atau keyboard. |
| Kontrol | Tombol utama dan sekunder, kontrol glass, serta pilihan periode custom. | SwiftUI `Button` dengan gaya bordered, borderedProminent, glass, dan glassProminent, serta `Picker` dengan gaya segmented. | Tombol dan segmen bergaya serupa, serta material regular dan prominent yang disimulasikan CSS. |
| Daftar | Baris seperti Beranda dengan ikon kategori dan nilai Rupiah. | SwiftUI `List` inset grouped, `Section`, dan `Image` dengan SF Symbols. | Daftar berkelompok dengan SVG dari ikon aplikasi dan nilai seleksi yang sama. |
| Formulir | Bidang, pemilih pilihan, dan lembar bawah seperti kontrol aplikasi. | SwiftUI `TextField`, `Menu`, dan `BottomSheet` dengan detent medium/large serta indikator tarik. | Input dan menu interaktif, serta dialog dengan kontrol perluas, perkecil, dan tutup. |

Kontrol berpasangan berbagi data dan pilihan dalam tab agar perbedaan bentuk mudah dibandingkan. Tema Terang atau Gelap dapat dipilih di setiap tab. Browser memuat Inter Variable dari aset lokal. iOS memakai font sistem. Jika Liquid Glass tidak didukung atau preferensi Reduce Transparency/Reduce Motion aktif, kontrol SwiftUI memakai gaya solid. iOS memakai API native yang ada di paket terpasang. Hasil visual, interaksi dan aksesibilitas native masih perlu ditinjau di iPhone. Referensi Apple berasal dari panduan resmi, sementara file Figma contoh memiliki asal kit yang belum terverifikasi. [Audit referensi dan API](APPLE_UI_REFERENCE.md)

## Menjalankan dengan dependensi repositori

Siapkan font web dari root repositori, lalu mulai proyek showcase. Jalankan perintah Expo dari direktori showcase agar app root produksi tidak dipakai.

```sh
node src/showcase/prepare-web.mjs
cd src/showcase
node ../../node_modules/expo/bin/cli start --go
node ../../node_modules/expo/bin/cli export --platform web --output-dir dist
```

Hasil ekspor web dilayani pada prefiks `/showcase/`. Permintaan langsung ke `/showcase/controls`, `/showcase/lists`, dan `/showcase/form` perlu fallback ke HTML showcase, termasuk saat reload. Aset di bawah `/showcase/` independen dari aset web produksi.

## Tangkapan layar Chromium

| Komponen | Terang | Gelap |
| --- | --- | --- |
| Ringkasan | [Saldo, tren dan dock](media/ui-showcase/ringkasan-terang.png) | [Saldo, tren dan dock](media/ui-showcase/ringkasan-gelap.png) |
| Kontrol | [Tombol, material dan segmen](media/ui-showcase/kontrol-terang.png) | [Tombol, material dan segmen](media/ui-showcase/kontrol-gelap.png) |
