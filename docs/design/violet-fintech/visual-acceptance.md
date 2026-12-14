# Kriteria penerimaan visual dan interaksi

## Kesetaraan dengan Page 2

- Pasangkan hasil render dengan file SVG dan checksum, tema, 390 × 844, serta keadaan yang sama. Pakai data sintetis yang menghasilkan pola angka dan panjang label yang sebanding.
- Periksa Lato yang benar-benar dirender, ukuran/bobot, baseline, dan alignment. Uji format Rupiah negatif, nol, dan panjang, termasuk penyejajaran sisi kanan dan digit tabular. Uji ukuran teks sistem lebih besar pada layar sempit.
- Periksa luas kanvas, margin, padding, susunan kelompok, warna permukaan dan opacity. Bandingkan arah/stop gradien, kontur kartu, urutan lapisan, dan crop ilustrasi sesuai dimensi sumber. Potongan kartu Transfer dalam deret Beranda adalah bagian dari referensi. Kelanjutan kontrol harus tetap dapat dijangkau.
- Periksa dock di lima keluarga layar yang memilikinya. Ukur bahu dan dasar cekungan, pusat serta diameter plus, urutan ikon, label, seleksi, keseimbangan kedua sisi, dan inset bawah. Pada Tambah transaksi dan Asisten, periksa footer khusus beserta perilakunya ketika keyboard muncul.
- Lacak selisih geometri dalam satuan yang sama. Periksa dengan overlay per komponen pada frame sumber. Catat perbedaan perender, misalnya antialiasing, beserta deviasi layout atau warna yang memerlukan persetujuan desain.

[Spesifikasi](design-specifications.md) · [Geometri](geometry.md) · [Register SVG](references/README.md)

## Temuan pada sumber

Perhitungan WCAG memakai warna solid pada SVG, dengan luminansi relatif sRGB. Angka ini mengukur pasangan contoh dan tidak menilai seluruh gradient atau perangkat.

| Pasangan terang | Rasio | Implikasi |
| --- | --- | --- |
| Sapaan Beranda `#D974BB` di atas `#FFFFFF` | 2,93:1 | Di bawah ambang 3:1 untuk teks besar |
| Label Pemasukan putih pada kartu `#D974BB` | 2,93:1 | Di bawah ambang 4,5:1 untuk teks biasa |
| Label metrik Beranda `#77768C` pada `#F7F7FA` | 4,13:1 | Di bawah ambang teks biasa |
| Placeholder pencarian Riwayat dan composer Asisten `#747384` pada `#F7F7FA` | 4,34:1 | Di bawah ambang teks biasa |
| Batang seri keluar `#D975BB` pada kanvas putih | 2,91:1 | Di bawah 3:1 untuk grafis yang diperlukan untuk memahami data |
| Teks utama `#171532` di atas kanvas putih | 17,65:1 | Memenuhi ambang teks biasa pada pasangan ini |

Catat penyelesaian kontras sebelum menerima implementasi. Perubahan warna atau penanganan kontras lain memerlukan validasi desain dalam identitas Violet Fintech. Untuk grafik, uji alternatif label/angka dan perbedaan seri yang dapat dipahami tanpa warna.

Secara terpisah, tombol kembali 42 × 42, aksi Edit/Konfirmasi setinggi 40, dan lingkaran Kirim berdiameter 38 berasal dari ukuran visual. SVG tidak menetapkan area sentuh. Jadikan 44 × 44 pt sebagai target area sentuh iOS dan cek bahwa perluasan area tidak saling menimpa. [Apple HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Validasi perilaku setelah implementasi

- Konten terakhir dan aksi penting tetap dapat dicapai dengan dock, keyboard, perangkat ber-inset, serta skala teks sistem yang berbeda. Periksa safe area diterapkan sekali, termasuk saat scroll.
- Periksa nama kontrol, urutan fokus, keadaan terpilih, nilai grafik, dan umpan balik dengan VoiceOver. Uji navigasi keyboard pada web bila tersedia.
- Periksa alur yang sudah didukung aplikasi saat menjumpai hasil kosong, validasi, pemuatan, kegagalan, pembatalan dan konfirmasi. SVG menunjukkan satu keadaan statis. Gunakan varian atau aturan yang disetujui untuk keadaan tambahan.
- Tegaskan bahwa rute dan hasil finansial tetap benar saat Beranda membuka Dompet, Statistik atau Profil, saat pengguna memilih transaksi di Riwayat, dan saat draf Asisten diedit atau dikonfirmasi.

Audit offline memakai panduan Lazyweb untuk aksesibilitas, iOS, dashboard, dan kesetaraan terhadap Figma. Pemeriksaan handoff mencakup render SVG di Chromium serta pengukuran sumber. Perilaku native dan keadaan interaksi menjadi verifikasi tahap implementasi. [Skill Lazyweb lokal](../../../.agents/skills/lazyweb-apply-design-best-practices/SKILL.md)
