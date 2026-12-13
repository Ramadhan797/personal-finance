# Skill resmi Expo

Salinan dari arsip resmi Expo pada commit `6ec5639dbb9c75b2e5ee89ff7f0b2c1c0bae9f1f`. Verifikasi membandingkan nama, mode arsip, dan isi seluruh 207 berkas dengan `git archive` dari objek Git upstream. [Sumber Expo](https://github.com/expo/skills/tree/6ec5639dbb9c75b2e5ee89ff7f0b2c1c0bae9f1f)

Folder di sini memuat 23 skill dari paket `expo` v1.17.11 dan dua skill eksperimental dari `expo-experiments` v0.3.1 (`expo-mascot` dan `expo-migrate-module`). Setiap folder mempertahankan `SKILL.md`, metadata `agents/openai.yaml` dan seluruh berkas pendamping yang tersedia. Lisensi utama MIT dicantumkan di direktori ini dan lisensi MIT milik Emil Kowalski tetap berada di folder `expo-animation`.

Skrip dalam folder skill ditinjau saat pemasangan. `status-summary.cjs` merangkum respons pekerjaan EAS dari stdin. `fetch.js` mengambil URL melalui jaringan dan menyimpan cache lokal di `scripts/.cache`. `list-components.js` membaca deklarasi komponen dari instalasi lokal `@expo/ui`. Ketiganya disalin tanpa dijalankan. Rujuk [aturan proyek](../../AGENTS.md#skill-resmi-expo) sebelum memakai skill.
