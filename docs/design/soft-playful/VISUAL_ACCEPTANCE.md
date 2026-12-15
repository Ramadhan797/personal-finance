# Kriteria penerimaan visual

## Temuan audit offline P2.2

Audit memakai [Lazyweb lokal](../../../.agents/skills/lazyweb-apply-design-best-practices/SKILL.md) untuk hierarki, grafik, aksesibilitas dan formulir, ditambah [Expo Design System](../../../.agents/skills/expo-design-system/SKILL.md) dan [Expo Router](../../../.agents/skills/expo-router/SKILL.md). Audit mencakup pratinjau yang ada, struktur SVG dan kalkulasi kontras. Pengujian interaksi, perangkat, dan rendering produksi dilakukan pada fase implementasi.

Rasio berdasarkan luminans relatif sRGB atas warna solid tanpa compositing. Untuk gradien, kombinasi pada kedua stop memberi batas yang harus dikonfirmasi di posisi teks. Target AA 4,5:1 teks biasa, 3:1 teks besar serta bagian grafis/kontrol informatif. [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-minimum)

| Elemen | Rasio | Tindakan sebelum implementasi |
|---|---:|---|
| Teks utama / kanvas, Terang dan Gelap | 16,25 / 16,55 | Pertahankan. |
| Sekunder / panel netral, Terang dan Gelap | 5,00 / 7,35 | Pertahankan. |
| Label dock aktif dan biasa / dock | 7,75 / 7,80 | Pertahankan dan beri status terpilih secara semantik. |
| Putih / hero Terang, stop awal dan akhir | 3,38 / 7,11 | Teks besar lolos di stop. Label kecil di area terang perlu perbaikan. Kandidat tempatkan label pada bidang gelap solid seperti `#8556B7` (5,23:1 putih) atau turunkan stop awal ke warna itu. Pertahankan identitas melalui opsi yang disetujui. |
| Putih / hero Gelap, stop awal dan akhir | 7,78 / 12,99 | Pertahankan. |
| Putih / CTA violet `#7056B2` dan lavender `#C6A5F4` | 5,73 / 2,08 | Untuk CTA Gelap berisi lavender, kandidat teks tinta `#171532` (8,48:1). Verifikasi fill aktual untuk setiap aksi. |
| Aksen `#7056B2` / lavender `#E9D9FC` | 4,31 | Kandidat uji tinta yang lebih gelap, mis. `#6541B2` (5,35:1). |
| Putih / stop awal FAB | 3,62 | Lolos batas ikon solid. Verifikasi stroke pada ukuran aktual. |
| Seri donut / kanvas Terang, urutan legenda | 4,23 / 2,81 / 1,87 / 2,33 | Beri pemisah/batas kontras atau pengkodean bentuk serta daftar tekstual yang menyampaikan semua nilai. Uji juga antar-seri dan tema Gelap. |

## Gerbang penerimaan fase berikutnya

1. Bandingkan setiap layar Terang/Gelap pada 390 × 844 dengan SVG. Gunakan lebar 320 dan 430, Dynamic Type 150% dan ukuran aksesibilitas sistem, nominal panjang, negatif, pengarsipan, item kosong, dan data padat. Ilustrasi boleh mengecil atau berpindah saat ruang terbatas. Jangan memotong nominal.
2. Periksa visual hero, alur label, posisi kartu dan dock terhadap [geometri](DESIGN_SYSTEM.md). Pusat FAB dan ukuran 74 pt tetap. Jaga target 44 × 44 pt minimal, safe area tunggal, scroll terakhir bebas dock, home indicator sistem, dan fokus keyboard terlihat. Uji keyboard terbuka, rotasi atau perubahan lebar, tombol kembali, dan state tutup/batal. Konfirmasi dock di perangkat iOS.
3. Gunakan label bermakna untuk ikon, state pilihan, fokus error, urutan VoiceOver, hint aksi destruktif, dan ringkasan grafik. Jangan mengandalkan warna saja. Uji navigasi keyboard web dan VoiceOver iOS secara manual. Untuk gerak, sediakan Reduce Motion dan hindari dekorasi yang menunda tugas.
4. Pastikan UI mempertahankan simpan/edit/transfer, filter, cadangan, kontrol akses, dan konfirmasi Asisten. Semua angka layar berasal dari data produksi yang ada. Visualisasi historis, saldo, dan badge konseptual dibedakan lewat judul serta keterangan.
5. Verifikasi asal aset dari manifest dan tepi transparan di kedua tema. Tinjau keterbacaan nominal dengan ilustrasi, konsistensi gaya, ketajaman pada 2×/3×, kompatibilitas SVG, dan notice di paket distribusi.
