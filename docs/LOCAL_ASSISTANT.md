# Penyedia asisten lokal · Fase 5B.1

Komponen di bawah PinGate memperoleh provider melalui `useLocalAssistant()`. Di luar sesi buku yang terbuka nilainya null. `isAvailable()` memeriksa sesi. `availability()` melaporkan kemampuan perangkat dan jalur yang bisa dipakai. Pada browser, status inferensi adalah `not-installed`. Pada native, `available` memerlukan modul yang cocok, SDK Foundation Models dengan compiler Swift 6.2+, iOS 26+, Apple Intelligence siap dan `supportsLocale(id-ID)`. Selain itu, provider memakai aturan. Sumber pada setiap hasil menunjukkan jalur yang benar-benar menghasilkan draf.

### Generasi terstruktur pada perangkat

Modul Expo memeriksa kembali kesiapan tepat sebelum membuat `LanguageModelSession` baru dengan `SystemLanguageModel.default`. Satu permintaan aktif menggunakan `respond(to:generating:)` dan skema `@Generable` berisi judul, kutipan nominal, serta jenis transaksi. Permintaan tidak membawa saldo, riwayat, dompet atau kategori. Aplikasi tidak menyimpan atau mencatat prompt, transkrip maupun balasan. Tidak ada jalur jaringan atau pemanggilan pengunduhan model di provider. [Dokumentasi sesi Apple](https://developer.apple.com/documentation/foundationmodels/languagemodelsession)

Masukan yang memenuhi tata bahasa Rupiah diperiksa lebih dulu. Provider membandingkan nominal keluaran dengan token asli dan nilai integer positif yang aman, memeriksa kutipan judul dan bukti arah transaksi, serta menolak bidang tambahan. Draf AI memakai sumber `apple-foundation-models`. Jika bahasa tidak didukung, model sibuk, panggilan gagal atau bukti keluaran tidak cocok, hasil berasal dari `rules`. Jika sesi atau permintaan dibatalkan, pemanggil mendapat kesalahan pembatalan. Tugas Swift menerima pembatalan per ID serta saat iOS meninggalkan keadaan aktif. Hasil terlambat dibuang.

### Parser transaksi Indonesia

Contoh `TF 100k dari BCA ke Go Pay kemarin` menghasilkan usulan transfer Rp100.000 dengan tanggal WIB. Provider menerima snapshot baca-saja berisi nama, ID dan status arsip dompet serta nama, ID, jenis dan hubungan induk kategori dari buku yang sedang diotorisasi. Snapshot diberikan pemanggil sewaktu meminta usulan dan hanya digunakan parser. Model menerima teks pengguna tanpa snapshot atau metadata buku. Dompet dan kategori harus cocok dengan nama yang tersedia. Bentuk `kategori Kuliner/Kopi Susu` dapat memperjelas subkategori dengan nama berulang.

Satuan `rb`, `ribu`, `k`, `jt`, dan `juta` mendukung koma desimal jika hasil akhirnya Rupiah bulat. Bentuk `Rp25.000` memakai titik ribuan. Tanggal ISO, tanggal numerik hari/bulan/tahun, nama bulan Indonesia, hari ini, kemarin, besok, lusa dan hitungan hari lampau ditafsirkan dalam WIB. Tanggal tanpa tahun memakai tahun berjalan di WIB. Tanpa tanggal yang jelas, draf membiarkan tanggal kosong. Negasi dan rencana mengosongkan bidang transaksi. Nominal ganda, mata uang asing dan nilai ambigu dibiarkan kosong. Parser mencakup bentuk yang didokumentasikan dan kosa kata terbatas.

Konfirmasi tetap wajib. Pemanggil harus menampilkan draf, meminta pengguna memeriksa nominal, jenis, dompet, kategori dan tanggal, lalu memakai perintah transaksi biasa setelah konfirmasi. Penguncian, perpindahan ke latar belakang, dan pelepasan gerbang membatalkan sesi. Pemanggil dapat membatalkan satu permintaan dengan AbortSignal.

## Pilihan mesin untuk evaluasi perangkat

| Pilihan | Perangkat dan Bahasa Indonesia | Lisensi dan memori |
| --- | --- | --- |
| Aturan deterministik | Berfungsi di iPhone yang menjalankan aplikasi dan browser. Tata bahasa Indonesia terbatas seperti di atas. | Kode proyek, tanpa bobot model. Satu masukan dibatasi 256 unit UTF-16. |
| Apple Foundation Models | API model sistem tersedia mulai iOS 26 dengan SDK yang memuat FoundationModels. Perangkat harus mendukung Apple Intelligence, misalnya iPhone 15 Pro/Pro Max atau keluarga iPhone 16. Status pendaftaran layanan, kesiapan model, dan dukungan locale diperiksa saat berjalan. Bahasa Indonesia belum tercantum pada daftar bahasa Apple Intelligence yang ditinjau. | Model milik Apple, dikelola sistem dan tunduk pada ketentuan SDK serta penggunaan Foundation Models. Kebutuhan penyimpanan sistem bergantung versi/perangkat. RAM puncak aplikasi perlu diukur pada perangkat. |
| llama.cpp dan Qwen3-0.6B | Kandidat inferensi lokal dengan kuantisasi. Keluarga Qwen3 mencantumkan bahasa Indonesia. Akurasi nominal, negasi dan kategori untuk varian kecil perlu diuji langsung. | Runtime llama.cpp memakai MIT dan bobot Qwen3-0.6B memakai Apache 2.0. Estimasi kasar bobot 0,6 miliar parameter pada 4 bit sekitar 300 MB desimal, sebelum metadata, tensor berpresisi lain, cache konteks dan buffer kerja. Ini bukan pengukuran RAM atau ukuran distribusi. |

Apple menyediakan kemampuan bahasa per model dan API untuk membedakan perangkat tidak memenuhi syarat, Apple Intelligence nonaktif, dan model belum siap. Pemeriksaan kemampuan berjalan terpisah dari permintaan generasi. [SystemLanguageModel](https://developer.apple.com/documentation/foundationmodels/systemlanguagemodel) · [Dukungan locale](https://developer.apple.com/documentation/foundationmodels/systemlanguagemodel/supportslocale(_:)) · [Persyaratan Apple Intelligence](https://support.apple.com/en-us/121115) · [Ketentuan penggunaan](https://developer.apple.com/apple-intelligence/acceptable-use-requirements-for-the-foundation-models-framework/)

Untuk alternatif yang dibundel, distribusi perlu membawa pemberitahuan lisensi runtime dan bobot yang dipilih. [llama.cpp](https://github.com/ggml-org/llama.cpp) · [Lisensi runtime](https://github.com/ggml-org/llama.cpp/blob/master/LICENSE) · [Kartu dan lisensi model](https://huggingface.co/Qwen/Qwen3-0.6B) · [Daftar bahasa Qwen3](https://qwenlm.github.io/blog/qwen3/)

Verifikasi native yang tertunda mencakup kompilasi Swift dengan SDK iOS, hasil probe pada iPhone kompatibel dan lama, layanan nonaktif, serta model belum siap. Pada iPhone yang melaporkan dukungan id-ID, uji generasi, penolakan model, interupsi saat penguncian dan hasil setelah kembali aktif. Ukur memori puncak, waktu muat dingin, latensi respons pertama, dampak termal dan akurasi IDR pada contoh sintetis berbahasa Indonesia dalam mode pesawat.

## Pertanyaan keuangan baca-saja

Di **Asisten lokal → Mode tanya keuangan**, gunakan satu topik per pertanyaan, misalnya “Pemasukan hari ini”, “Pengeluaran bulan ini dompet BCA kategori Makanan”, “Peringkat kategori minggu ini”, atau “Bandingkan pengeluaran bulan ini dengan bulan lalu”. Aktivitas menerima periode kalender WIB dan rentang ISO dengan awal dan akhir inklusif. Rata-rata memakai seluruh hari kalender dalam rentang. Perbandingan memakai panjang periode kalender yang setara hingga hari ini. Filter induk kategori mencakup turunannya dan riwayat tetap mencakup kategori arsip.

Saldo, tabungan dan sisa pokok adalah posisi terkini. Anggaran memakai periode tiap aturan aktif. Proyeksi tagihan menampilkan jadwal pengeluaran dan jatuh tempo utang mendatang yang belum tercatat sebagai pembayaran. Periode bawaan tagihan adalah tujuh hari termasuk hari ini. Gunakan nama eksplisit setelah kata “dompet” atau “kategori” jika filter berlaku. Mode ini menghitung angka secara deterministik dari snapshot di sesi yang sedang terbuka. Penguncian menghapus pertanyaan dan jawaban dari memori.

## Simulasi keuangan

Buka **Asisten lokal → Simulasi keuangan**. Setiap hasil memakai satu revisi buku yang terotorisasi, nominal rupiah bulat dan tanggal WIB. Mengedit input membuang hasil lama. Perubahan revisi buku atau penguncian sesi membersihkan skenario. Seluruh perhitungan berjalan lokal.

| Simulasi | Arti hasil |
| --- | --- |
| Batas belanja harian | Dana bebas sesudah seluruh pembayaran dalam horizon dibagi jumlah hari, dibulatkan ke bawah. Setiap anggaran umum aktif membatasi hasil sesuai sisa hari periodenya, setelah memperhitungkan beban biasa terjadwal yang terlihat dalam horizon. Anggaran kategori dan dompet berlaku pada cakupannya sendiri. |
| Proyeksi arus kas | Saldo tercatat ditambah penerimaan terjadwal, dikurangi pembayaran dalam horizon. Alokasi sudah termasuk dalam saldo tercatat. |
| Kemampuan membeli | Dana bebas sekarang dikurangi tagihan dan harga yang dimasukkan. Selisih menunjukkan sisa atau kekurangan secara gabungan di semua dompet. |
| Kesiapan membayar tagihan | Membandingkan seluruh pembayaran dalam horizon dengan dana bebas sekarang. Pokok lewat jatuh tempo dan kejadian tertunda masuk dalam perhitungan. |
| Target tabungan | Sisa target setelah alokasi dibagi jumlah hari hingga tanggal simulasi, dibulatkan ke atas. Untuk target tanpa tenggat atau yang sudah terlewat, isi tanggal simulasi baru. |
| Pelunasan utang | Sisa pokok dibagi pembayaran pokok bulanan, dibulatkan ke atas. Jumlah bulan mengasumsikan satu pembayaran setiap bulan. Bunga dan biaya memerlukan perhitungan terpisah. |
| Dana darurat | Biaya bulanan yang diisi × bulan perlindungan. Jika biaya dikosongkan, dasar perhitungan adalah pengeluaran biasa tercatat bulan kalender sebelumnya. Pengguna dapat mengoreksi biaya jika catatan belum lengkap. |

Periode kas mencakup hari ini hingga maksimal 92 hari. Proyeksi mengasumsikan pembayaran sesuai jadwal dan pelunasan sisa utang pada jatuh tempo. Angsuran pokok hingga jatuh tempo mengurangi sisa yang diproyeksikan, dan hanya bunga serta biaya cicilan yang memakan anggaran. Setelah pelunasan proyeksi, cicilan lanjutan atas pokok tersebut dikecualikan. Piutang masuk dalam proyeksi penerimaan apabila ada jadwal penagihan. Pendapatan historis tidak diekstrapolasi. Saldo lintas dompet mengikuti ringkasan buku, sehingga kebutuhan likuiditas tiap dompet perlu diperiksa terpisah.

Identitas kejadian menghindari duplikasi antara jadwal dan pembayaran tercatat. Kejadian yang dilewati atau dibatalkan dikecualikan. Antrean tanggal lampau yang belum diproses, kejadian yang perlu ditinjau, atau saldo yang sudah mencakup entri bertanggal mendatang memerlukan peninjauan sebelum proyeksi kas ditampilkan.

## Hasil audit Fase 5D

Navigator mempertahankan alamat layar selama siklus kunci. PinGate melepas provider, buku, percakapan, dan hasil dari pohon tampilan. Konfirmasi draf membawa ID draf, revisi yang ditinjau, dan sinyal sesi hingga transaksi penyimpanan. Audit kode provider JavaScript dan modul Swift tidak menemukan pencatatan prompt, persistensi percakapan atau permintaan layanan jaringan. Uji Chromium luring mengonfirmasi buku IndexedDB tetap identik setelah bertanya, mengubah harga simulasi, mengunci, dan membuka kembali asisten.

Filter tabungan per dompet memakai asal alokasi. Proyeksi jawaban tagihan dan simulasi memakai sisa pokok yang sama setelah cicilan. Filter kategori menghitung bagian pengeluaran berupa bunga dan biaya pada cicilan. Untuk pinjaman dengan pokok Rp500.000, pembayaran pokok Rp100.000 beserta bunga dan biaya Rp20.000 menghasilkan pembayaran terjadwal Rp120.000 dan sisa pokok jatuh tempo Rp400.000.

### Pengukuran deterministik pada Linux

Jalankan `node scripts/measure-assistant.mjs` pada checkout ini. Pengukuran memakai Node 24.22.3, Linux x64, lima pemanasan lalu 31 pengulangan per operasi. Tabel menampilkan median dan persentil ke-95 dalam milidetik. Buku sintetis berisi dua dompet, 25 kategori, 60 hari aktivitas, anggaran, alokasi, pokok utang dan satu jadwal mingguan. Waktu pembuatan ringkasan dari buku di memori diukur terpisah. Parser menerima katalog dompet/kategori. Pertanyaan pengeluaran terfilter dan tujuh simulasi memakai ringkasan yang sudah tersedia.

| Operasi | 1.000 transaksi, median / P95 | 10.000 transaksi, median / P95 |
| --- | ---: | ---: |
| Ringkasan buku di memori | 0,338 / 0,703 | 2,754 / 12,781 |
| Parser deterministik | 0,095 / 0,244 | 0,060 / 0,093 |
| Pertanyaan pengeluaran | 0,773 / 2,320 | 5,639 / 6,816 |
| Ketujuh simulasi berurutan | 4,027 / 4,897 | 43,458 / 50,856 |

Pengukuran mencakup komputasi JavaScript. Pembacaan basis data, perenderan layar, dan inferensi Foundation Models memerlukan pengukuran tersendiri. Skrip juga membandingkan seluruh buku dengan salinannya setelah pengukuran. Angka perangkat fisik masih menunggu build Release iOS.

Pengukuran lanjutan pada Fase 6B.1 membandingkan komputasi asisten dengan kalkulasi batas WIB numerik pada buku sintetis yang sama. [Perbandingan sebelum dan sesudah](PERFORMANCE.md)
