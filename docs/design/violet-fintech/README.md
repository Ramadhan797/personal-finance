# Financuy V0 · Handoff Violet Fintech V2.0

Handoff mendokumentasikan **14 SVG** berukuran **390 × 844**, mencakup tujuh layar dalam tema terang dan gelap. Sumber visualnya adalah ekspor yang disuplai pengguna untuk **Figma Page 2 — Violet Fintech V2.0**. Pemetaan produksi memakai checkpoint `083f0610cf074b508603cf9d3104fe808a7e8fc0` di cabang `feat/ui-redesign`. [File Figma](https://www.figma.com/design/Li9S3jx2vMTPuI9fAlUQIh) · [Register sumber](references/README.md)

| Dokumen | Isi |
| --- | --- |
| [Spesifikasi desain](design-specifications.md) | Skala Lato, token warna, gradien dan spasi yang diukur dari SVG |
| [Geometri](geometry.md) | Kontur kartu, zona ilustrasi, dan bentuk serta posisi navigasi cekung |
| [Pemetaan layar dan rute](screen-route-map.md) | Cakupan tujuh desain dan inventaris 33 rute produksi |
| [Inventaris komponen](component-inventory.md) | Varian yang terlihat, komponen terkait, dan keadaan interaksi yang masih perlu desain |
| [Inventaris aset](asset-inventory.md) | Grup ilustrasi dan ikon yang dapat diinventarisasi, status lisensi, dan atribut untuk penggunaan ulang |
| [Urutan implementasi](implementation-sequence.md) | Dependensi dan tahapan setelah handoff |
| [Kriteria penerimaan](visual-acceptance.md) | Pemeriksaan kesetaraan visual dan temuan kontras |
| [Register referensi](references/README.md) | Arsip sumber, daftar file dan checksum untuk mencocokkan salinan offline |
| [V1 · Fondasi showcase](foundation-v1.md) | Implementasi terisolasi, kandidat kontras, dan tangkapan 390 × 844 |
| [V1.1 · Beranda Violet](home-v1.1.md) | Artwork baru, perbandingan Page 2, dan empat tangkapan kontras |

Pemetaan menghubungkan enam keluarga layar ke rute langsung. **Rencana keuangan** belum memiliki rute tunggal. **Dompet** tercantum di dock dan belum mempunyai SVG layar sendiri. SVG mendokumentasikan komposisi statis. Keadaan interaksi lanjutan, aturan responsif, dan treatment kontras yang perlu penyesuaian dicatat untuk validasi desain. [Pemetaan layar](screen-route-map.md) · [Kriteria penerimaan](visual-acceptance.md)

Seluruh SVG diperiksa secara struktural dan dirender secara offline di Chromium dengan Lato. Evaluasi memakai panduan Lazyweb lokal untuk aksesibilitas, UI mobile, tipografi, dashboard, dan kesetaraan Figma. Izin redistribusi untuk ekspor dan ilustrasi belum terverifikasi, sehingga register menyimpan identitas dan ukuran tanpa menerbitkan SVG atau hasil render. [Skill Lazyweb lokal](../../../.agents/skills/lazyweb-apply-design-best-practices/SKILL.md) · [Inventaris aset](asset-inventory.md)
