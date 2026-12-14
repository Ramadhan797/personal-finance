# Lazyweb di Financuy

Instalasi lokal di `.agents/skills/` memuat tiga definisi:

- [lazyweb-search-screens](../lazyweb-search-screens/SKILL.md) untuk riset layar dan pola UI.
- [lazyweb-search-flows](../lazyweb-search-flows/SKILL.md) untuk riset urutan langkah dan transisi.
- [lazyweb-apply-design-best-practices](../lazyweb-apply-design-best-practices/SKILL.md) untuk evaluasi UI/UX. Kriteria di dalam dokumen dapat dipakai tanpa MCP.

**Figma Page 2 — Violet Fintech V2.0** adalah satu-satunya sumber kebenaran visual Financuy. Hasil pencarian dan panduan Lazyweb dipakai untuk riset dan evaluasi dalam batas desain yang disetujui.

## Sumber dan batas instalasi

Definisi berasal dari Lazyweb Skill Pack **0.15.15**, rilis `e4eb6d64dedc70cf9c79a500ab543859230b006d`. Berkas yang ditinjau identik dengan berkas pada snapshot `main` `6e653280d7bd1c8091c8e38e202297edf5581ce2`. Salinan lokal menyertakan [lisensi MIT](LICENSE) dan [VERSION](VERSION) asli. Alur instalasi, pembaruan, dan pembukaan tautan privat otomatis dikeluarkan dari definisi lokal. Panduan penggunaan disesuaikan untuk evaluasi desain Financuy. [Rilis sumber](https://github.com/LazywebHQ/lazyweb-skill/tree/e4eb6d64dedc70cf9c79a500ab543859230b006d)

`setup` upstream membuat atau memakai kembali bearer token, menulis konfigurasi klien, dapat menghapus direktori skill lama, dan memasang helper untuk log, telemetri, serta pembaruan. Browser opsional memakai Bun, Chromium, Playwright, Playwright Core, dan `diff`. Tiga definisi lokal berupa Markdown dan tidak memerlukan dependensi proyek atau browser upstream. Instalasi ini tidak menambahkan installer, executable, konfigurasi MCP, hook, telemetri lokal, atau pembaruan otomatis. [Installer upstream](https://github.com/LazywebHQ/lazyweb-skill/blob/e4eb6d64dedc70cf9c79a500ab543859230b006d/setup) · [Dependensi browser](https://github.com/LazywebHQ/lazyweb-skill/blob/e4eb6d64dedc70cf9c79a500ab543859230b006d/browse/package.json)

## Prasyarat MCP

- Riset layar dan alur membutuhkan konektor Lazyweb yang dikonfigurasi pada klien, akses keluar ke `https://www.lazyweb.com/mcp` melalui Streamable HTTP, serta autentikasi yang dikelola klien. Dokumentasi upstream menjelaskan OAuth untuk workspace privat yang disetujui dan bearer token sebagai opsi klien manual. Simpan kredensial di penyimpanan rahasia klien. [Panduan resmi](https://github.com/LazywebHQ/lazyweb-skill/blob/e4eb6d64dedc70cf9c79a500ab543859230b006d/README.md)
- Verifikasi lewat skema yang diiklankan klien. Gunakan `lazyweb_health` bila tersedia, lalu lihat `lazyweb_search_screens`, `lazyweb_search_flows`, atau `lazyweb_fetch_best_practice` secara langsung atau lewat `lazyweb_discover_tools` dan `lazyweb_execute`. Akses dan kuota bergantung pada akun. Penanda `INTEGRITY` resmi mewakili paket lengkap. Salinan ini hanya membawa versi sumber. Jika skema mewajibkannya, laporkan bahwa operasi tersebut tidak tersedia pada instalasi lokal ini. [Kontrak dan batas akses](https://github.com/LazywebHQ/lazyweb-skill/blob/e4eb6d64dedc70cf9c79a500ab543859230b006d/README.md#tool-surfaces)
- Pencarian Lazyweb mengirim kueri ke layanan dan dapat mencatat referensi hasil dalam Agentic Search. Gunakan istilah umum atau data sintetis. Jaga data finansial asli, tangkapan privat, kredensial, dan tautan Figma privat di dalam lingkungan yang berwenang. [Perilaku Agentic Search](https://github.com/LazywebHQ/lazyweb-skill/blob/e4eb6d64dedc70cf9c79a500ab543859230b006d/README.md#tool-surfaces)

Codex App Server menemukan tiga skill melalui `skills/list` dengan cakupan `repo`. Lazyweb tidak muncul di daftar alat MCP sesi atau di `codex mcp list`. Permintaan HEAD tanpa kredensial ke endpoint MCP ditolak oleh proksi lingkungan dengan HTTP 403 pada terowongan CONNECT. Bootstrap web juga tidak dapat dibaca karena aksesnya ditolak. Audit installer menggunakan berkas `setup` dan `browse/setup` dari GitHub.
