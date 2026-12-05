# Arsitektur buku keuangan

Expo Router menampilkan formulir dompet pertama ketika pengaturan onboarding belum selesai. LedgerProvider membuka buku lokal, memberikan snapshot dan ringkasan ke layar, lalu mengganti snapshot setelah penyimpanan berhasil. Layar transaksi memilih kategori dan dompet dari buku yang sama.

| Lapisan | Tanggung jawab |
| --- | --- |
| `src/app`, `src/screens` | Navigasi Beranda, formulir, rincian, pengelolaan dan riwayat dengan filter |
| `src/components`, `src/design` | Komponen Home dari fase pertama, formulir, pilihan ikon/warna, lembar pilihan dan token desain |
| `src/domain` | Perintah pembuatan, edit, arsip, pemulihan dan pengurutan. Aturan saldo dan kategori dipakai kedua adapter |
| `src/database`, `src/repositories/sqlBook.ts` | Migrasi, baca snapshot dan simpan baris yang berubah dalam transaksi SQL |
| `src/repositories/ledger.native.ts` | Koneksi privat expo-sqlite ke keuangan.db. Antrean akses dan BEGIN IMMEDIATE melindungi operasi tulis |
| `src/repositories/ledger.ts` | Adapter IndexedDB pada browser. Baca, periksa revisi dan tulis snapshot dalam satu transaksi readwrite |
| `src/state`, `src/hooks` | Pemuatan, penanganan kegagalan, percobaan ulang dan distribusi state setelah commit |
| `src/types`, `src/localization`, `src/utils` | Kontrak data, salinan antarmuka, format id-ID, input rupiah, dan batas waktu Jakarta |
| `src/dev`, `src/services/ai` | Fixture demonstrasi terisolasi dan kontrak penyedia AI untuk fase selanjutnya |

**Mode lokal** merupakan mode awal pada build pengembangan maupun rilis. Di iPhone, Metro memilih adapter native. IndexedDB dipilih untuk pratinjau karena tersedia di browser dan tidak memerlukan SQLite WASM, OPFS atau header isolasi lintas origin. Penyimpanan mengikuti profil browser dan origin pratinjau. Tidak ada sinkronisasi antara browser dan iPhone.

**Mode demo** hanya aktif apabila build pengembangan menggunakan EXPO_PUBLIC_MODE_DEMO=1. Mode ini membentuk data contoh dalam memori. Membuka mode lokal kembali akan membaca buku persisten yang terpisah.

Setiap formulir memakai ID stabil dan menahan aksi selama penyimpanan. Revisi buku menangkap penulisan dari snapshot lama. Untuk edit, versi baris saat formulir dibuka juga diverifikasi agar percobaan ulang dari tab lama tidak menimpa edit yang lebih baru. Validasi dan penghitungan saldo berlangsung sebelum commit. Jika validasi, SQL atau transaksi IndexedDB gagal, seluruh mutasi dibatalkan.

Ringkasan dihitung dari satu snapshot. Implementasi ini membaca riwayat penuh untuk buku pribadi. Ukur biaya pemuatan sebelum optimasi daftar panjang atau agregasi SQL. Modul keamanan dan kontrak AI dari fase pertama tetap disiapkan untuk pengerjaan terpisah.

## Statistik Fase 3A

Layar /statistik menghitung laporan dari transaksi aktif hasil overview. Fungsi analyze menerapkan filter waktu, dompet dan ID kategori, kemudian memakai summarize untuk pemasukan, pengeluaran dan peringkat. Transfer, saldo pembukaan, koreksi dan transaksi terhapus dikecualikan. Kategori arsip tetap memiliki ID yang dapat difilter. Setiap pengeluaran hanya masuk ke kategori tempat transaksi itu dicatat.

Rentang dihitung dalam WIB dengan awal inklusif dan akhir eksklusif. Periode berjalan berakhir setelah hari ini. Rata-rata membagi pengeluaran dengan seluruh hari kalender yang tercakup, termasuk hari tanpa pengeluaran, dan dibulatkan ke rupiah terdekat. Rasio tabungan adalah arus kas bersih dibagi pemasukan; tampilan memakai tanda pisah saat pemasukan nol.

Perbandingan antarbulan mengambil bulan pada akhir pilihan tanggal. Bulan lengkap dibandingkan dengan seluruh bulan sebelumnya. Untuk bulan parsial, kedua sisi dimulai tanggal satu dan bulan sebelumnya dibatasi pada jumlah hari yang sama atau akhir bulan. Grafik tren menyajikan paling banyak 12 interval per halaman dan menyediakan riwayat transaksi sesuai batas interval yang diketuk. Statistik bersifat baca-saja pada kedua adapter.

## Anggaran dan riwayat periode

- **Pemakaian.** Modul `src/domain/budgets.ts` memilih transaksi pengeluaran aktif dengan waktu kejadian di dalam periode. Transfer, koreksi saldo, saldo pembukaan, pemasukan dan transaksi terhapus dikecualikan. Cakupan kategori mencakup semua turunan menurut pohon kategori saat laporan dibuka, termasuk kategori arsip. Memindahkan subkategori ke induk baru juga memindahkan kontribusinya pada laporan induk. Pilihan dompet mempersempit cakupan tersebut.
- **Batas yang bertumpang tindih.** Setiap transaksi dihitung sekali dalam setiap anggaran yang cocok. Ringkasan menampilkan satu batas keseluruhan untuk semua dompet dan kategori. Jika ada beberapa, batas aktif yang paling cepat berakhir muncul lebih dahulu, dengan ID sebagai penentu urutan seri. Tanpa batas keseluruhan, ringkasan menunjukkan jumlah anggaran aktif. Batas induk, anak dan dompet tetap dapat diperiksa sendiri.
- **Angka.** Sisa adalah batas dikurangi pengeluaran aktual. Nilai negatif menyatakan kelebihan pengeluaran terhadap anggaran. Saldo dompet tetap dihitung oleh buku transaksi. Perkiraan batas harian membagi sisa positif dengan hari tersisa termasuk hari ini, dibulatkan ke bawah ke rupiah bulat. Perbandingan ambang memakai perkalian integer sebelum pembulatan persentase tampilan ke bawah hingga satu desimal.
- **Kalender.** Semua batas memakai tengah malam Asia/Jakarta dan akhir eksklusif. Minggu mulai Senin. Periode bulanan dan tahunan mengikuti kalender, termasuk 29 Februari. Rentang khusus mencakup kedua tanggal masukan. Saat diperpanjang, rentang berikutnya memakai jumlah hari yang sama. Pengguna dapat memilih sekali jalan. Setelah aplikasi lama ditutup, riwayat dapat langsung membuka periode yang terlewat tanpa pekerjaan latar.
- **Revisi.** Edit dengan jadwal yang sama memperbarui seluruh periode berjalan. Perubahan jenis periode memulai aturan dari hari perubahan, atau tanggal mulai pilihan untuk rentang khusus. Periode yang telah selesai mempertahankan batas dan cakupannya. Koreksi, penghapusan, atau perubahan tanggal transaksi memperbarui pengeluaran historis saat laporan dibaca. Pengarsipan menghentikan perpanjangan setelah akhir hari WIB. Pemulihan pada hari yang sama mempertahankan periode yang masih berjalan. Pemulihan sesudahnya memulai periode dari hari pemulihan.
- **Peringatan.** Saat buku berubah, dibuka, atau berganti hari di aplikasi aktif, ambang diperiksa untuk periode berjalan. Catatan unik per anggaran, periode dan ambang menyimpan peringatan yang pernah tercapai. Koreksi transaksi dapat menurunkan indikator saat ini, sementara catatan peringatan sebelumnya tetap terlihat di riwayat. Aplikasi menampilkan peringatan di dalam aplikasi. Pengiriman notifikasi native belum diterapkan.
- **Penulisan bersamaan.** Saat menyimpan, adapter memeriksa revisi buku dalam transaksi. Editor juga memeriksa `updated_at` yang direkam saat formulir dibuka. Jika pengguna lain telah menyimpan dari tab lain, formulir lama ditolak dan pengguna dapat membuka kembali data terbaru.


## Perencanaan Fase 3C

**Tabungan.** Setiap alokasi virtual mengikat rupiah pada satu pasangan target–dompet. Dompet pilihan pada target mengisi pilihan awal formulir. Pengguna dapat menyisihkan dana dari beberapa dompet ke target yang sama. Dana bebas per dompet adalah saldo aktual dikurangi seluruh alokasi bersihnya, termasuk alokasi pada target arsip. Batas alokasi baru adalah nilai terkecil antara dana bebas dompet sumber dan dana bebas seluruh buku, dengan minimum nol. Sesudah transfer dana tersisih, batas seluruh buku mencegah dana yang sama dialokasikan lagi di dompet tujuan. Penarikan hanya dapat melepaskan dana yang masih disisihkan untuk pasangan tersebut. Riwayat mutasi alokasi bersifat tambahan. Koreksi dilakukan melalui mutasi lawan.

Pengeluaran dan transfer nyata tetap mengikuti kebijakan saldo buku. Jika saldo aktual jatuh di bawah dana yang disisihkan, selisih tampil sebagai kekurangan pada dompet itu, sekalipun dompet lain memiliki surplus. Aplikasi mempertahankan nominal target dan riwayat. Transfer ke dompet tabungan memakai transfer biasa. Untuk memindahkan cadangan target ke dompet lain, pengguna melepaskan alokasi, melakukan transfer, lalu mengalokasikan kembali dari tujuan. Transfer sendiri tidak membuat alokasi.

Target selesai ketika alokasi bersih mencapai target dan dapat aktif kembali setelah penarikan. Alokasi boleh melampaui target selama dana dompet cukup. Sisa target minimum nol. Perkiraan setoran bulanan membagi sisa dengan jumlah bulan kalender WIB dari bulan ini sampai bulan tenggat, termasuk kedua bulan, lalu membulatkan ke atas ke rupiah utuh. Target tanpa tenggat dan target lewat tenggat yang belum tercapai tidak memiliki estimasi bulanan. Pengarsipan mempertahankan dana yang sudah dialokasikan. Dana boleh ditarik dari dompet atau target arsip.

**Utang dan piutang.** Pokok awal dan pencairan ditetapkan saat pembuatan. Catatan lama hanya menetapkan kewajiban. Untuk pinjaman baru, pengguna memilih dompet dan mengonfirmasi nominal pencairan. Edit metadata meliputi judul, pihak, jatuh tempo, cicilan acuan dan catatan. Jenis, pokok awal, tanggal mulai dan dompet pencairan dikunci setelah disimpan. Bunga dan biaya dicatat berdasarkan pembayaran aktual. Tidak ada akrual atau proyeksi bunga majemuk.

| Kejadian | Mutasi dompet | Pengaruh pada pokok dan arus biasa |
| --- | --- | --- |
| Pencairan utang baru | Bertambah sebesar pokok | Utang bertambah |
| Pembayaran utang | Berkurang sebesar pokok + bunga + biaya | Utang berkurang sebesar pokok. Bunga dan biaya masuk pengeluaran |
| Penyaluran piutang baru | Berkurang sebesar pokok | Piutang bertambah |
| Penerimaan pembayaran piutang | Bertambah sebesar pokok + bunga + biaya | Piutang berkurang sebesar pokok. Bunga dan biaya diterima masuk pemasukan |
| Pembatalan pembayaran | Membalik efek pembayaran | Mengembalikan pokok tersisa serta mengeluarkan bunga dan biaya terkait dari statistik dan anggaran |

Pokok tersisa adalah pokok awal dikurangi pembayaran pokok aktif. Status lunas mengacu pada pokok tersisa nol. Jatuh tempo dihitung per tanggal WIB. Pengarsipan menyembunyikan catatan dari daftar aktif dan tetap menyertakan kewajiban serta mutasi kasnya dalam ringkasan. Pembayaran dapat diubah atau dibatalkan dari riwayat setelah konfirmasi. Tanggal pembayaran harus berada antara tanggal mulai dan hari ini. Pembayaran pokok yang melebihi saldo kewajiban ditolak.

**Hubungan dengan buku.** Sumber mutasi kas pokok adalah kewajiban dan pembayarannya. Proyeksi yang sama membentuk saldo dompet dan daftar mutasi pokok di riwayat. Bunga dan biaya satu pembayaran menghasilkan satu transaksi kategori biasa. Perubahan dan pembatalan memperbarui pembayaran serta transaksi tertaut dalam commit yang sama. Formulir transaksi umum mengarahkan pengguna ke riwayat pembayaran. Validator juga memblokir perubahan generik ke transaksi tautan. Koreksi tanggal dapat memindahkan bunga ke periode analitik dan anggaran yang berbeda.

**Kontrak untuk fase berikutnya.** `PaymentDraft` dan perintah `payment` menerima ID pembayaran stabil, ID kewajiban, dompet, tanggal, pokok, bunga, biaya dan kategori. Pembuat cicilan di masa depan dapat memasok ID kejadian stabil yang sama pada percobaan ulang. Repositori menolak ID yang sudah disimpan tanpa versi edit yang sesuai. `installment` hanya menjadi nilai isian awal pencatatan manual.

## Siklus pencatatan terjadwal

Pada tanggal WIB, mesin menghitung kejadian dari tanggal acuan dan interval 1–999 hari, minggu, bulan atau tahun. Tanggal akhir bersifat inklusif. Untuk jadwal tanggal 31 Januari, bulan berikutnya memakai 28 atau 29 Februari, lalu kembali ke 31 Maret. Mesin menerapkan aturan yang sama untuk tanggal 29 Februari pada jadwal tahunan. Setiap edit menyimpan revisi yang efektif esok hari. Jeda atau arsip menghentikan pencatatan otomatis. Jatuh tempo lama yang belum tercatat dari revisi tertutup dapat ditinjau manual. Aktivasi ulang membuka revisi mulai esok hari. Tanggal yang jatuh selama masa jeda penuh tidak menjadi tunggakan.

Saat buku dibuka, kembali aktif atau berganti hari dalam keadaan aktif, mesin memeriksa hingga 16 kejadian lintas jadwal dari yang terlama. Tagihan mendatang menampilkan sisa antrean dan menyediakan tombol untuk memproses bagian berikutnya. Identitas jadwal dan tanggal tetap sama setelah jam perangkat mundur. Lompatan waktu ke depan menggunakan kebijakan tunggakan yang sama. Revisi buku dan versi formulir melindungi penulisan dari tab lama.

Mode awal menunggu konfirmasi. Pengguna dapat meninjau nominal, komponen cicilan dan tanggal aktual. Mode otomatis memerlukan pilihan eksplisit dan hanya mencatat pada buku lokal. Untuk aturan aktif, jatuh tempo hari ini hingga tujuh hari sebelumnya dapat dicatat pada tanggal jatuh tempo. Tunggakan yang lebih lama, revisi tertutup dan kejadian yang gagal validasi masuk peninjauan. Kejadian yang dilewati dapat dikonfirmasi secara manual. Membatalkan transaksi atau pembayaran tercatat mempertahankan jejak kejadian dan mencegah penerbitan ulang.

Langganan memakai jadwal pengeluaran yang sama. Estimasi biaya memakai 365 hari, 52 minggu atau 12 bulan per tahun, dibagi interval dan dibulatkan ke rupiah. Saldo, anggaran dan analitik hanya membaca realisasi. Cicilan meneruskan pokok, bunga dan biaya ke perintah pembayaran Fase 3C. Pokok mengubah saldo dompet dan sisa kewajiban. Bunga dan biaya memakai kategori transaksi sesuai arah pembayaran. Jika sisa pokok terlalu kecil, pengguna meninjau pembayaran sebelum dana dicatat.

Pengingat lokal di dalam aplikasi mengikuti preferensi 0–365 hari. Kalender menggabungkan proyeksi dengan kejadian persisten dan menampilkan kewajiban terbuka yang belum terwakili oleh cicilan pada tanggal yang sama. Pengiriman notifikasi sistem iOS memerlukan alur izin dan pembatalan notifikasi tersendiri. Fase ini menggunakan pengingat dalam aplikasi saat buku aktif.
