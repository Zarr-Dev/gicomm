# Kerangka hukum lokapasar digital Gicomm

**Versi:** 1.1-draft  
**Tanggal riset:** 19 Desember 2026  
**Cakupan:** layanan lokapasar produk digital yang dioperasikan dari/untuk Indonesia.

> Dokumen ini adalah peta kerja produk dan kepatuhan, bukan pendapat hukum. Penerapan pasal bergantung pada bentuk badan usaha, peran Gicomm dalam transaksi, jenis produk, lokasi pengguna, dan alur teknis yang benar-benar beroperasi. Identitas pengelola, kontak, vendor, lokasi pemrosesan, serta kontrak wajib diverifikasi sebelum kebijakan dipublikasikan sebagai final.

## 1. Regulasi utama

| Regulasi | Relevansi pada Gicomm | Dampak produk/operasional |
|---|---|---|
| Permendag 19/2026 tentang Penyelenggaraan Usaha Perdagangan Melalui Sistem Elektronik | Aturan PMSE yang lebih baru; berlaku 8 Juni 2026 dan mencabut Permendag 31/2023. | Klasifikasi model bisnis/PPMSE, persyaratan pelaku usaha, penawaran elektronik, transparansi harga/biaya, iklan, pembinaan dan pengawasan. Jangan gunakan Permendag 31/2023 sebagai satu-satunya acuan aktif. |
| PP 80/2019 tentang PMSE | Kerangka perdagangan melalui sistem elektronik. | Informasi pelaku usaha dan penawaran, kontrak elektronik, bukti transaksi, pengiriman/pemenuhan, pengaduan, dan aspek lintas batas perlu diterjemahkan ke alur nyata. |
| PP 71/2019 tentang Penyelenggaraan Sistem dan Transaksi Elektronik | Tata kelola sistem elektronik dan transaksi. | Keandalan, keamanan, pengelolaan sistem, jejak audit, tata kelola dokumen/informasi elektronik, dan prosedur insiden. |
| UU 27/2022 tentang Pelindungan Data Pribadi | Berlaku untuk pemrosesan data akun, profil, pesan, wishlist, ulasan, log, dan data transaksi bila diaktifkan. | Dasar pemrosesan per tujuan, transparansi, minimisasi, akurasi, keamanan, pemenuhan hak subjek data, retensi, pengendalian vendor, serta notifikasi insiden. |
| UU 8/1999 tentang Perlindungan Konsumen | Relasi informasi, klaim, harga, promosi, layanan dan keluhan konsumen. | Informasi tidak boleh menyesatkan; harga/biaya dan syarat penting harus terlihat sebelum persetujuan; prosedur keluhan/refund perlu disiapkan sesuai hukum. |
| UU 28/2014 tentang Hak Cipta dan Putusan MK 84/PUU-XXI/2023 | Produk digital dapat memuat kode, desain, musik, film, buku, font, gambar, game, dan aset pihak ketiga. Putusan MK memaknai larangan pembiaran pelanggaran Hak Cipta agar mencakup platform layanan digital berbasis UGC. | Seller warranty atas hak distribusi, prosedur notice-and-takedown, bukti lisensi, penanganan pengulangan pelanggaran, dan jalur banding. |
| UU 1/2024 tentang Perubahan Kedua UU ITE | Informasi/transaksi elektronik dan tata kelola layanan digital. | Perlu dikaji bersama PP 71/2019 dan ketentuan turunannya untuk konten, sistem dan kewajiban PSE. |
| PP 17/2025 tentang Tata Kelola Penyelenggaraan Sistem Elektronik dalam Pelindungan Anak | Relevan karena marketplace adalah layanan elektronik dan bisa diakses anak. | Penilaian risiko usia, perlindungan data anak, desain sesuai usia, kontrol akses dan persetujuan orang tua/wali bila diwajibkan. |
| PP 28/2025 tentang Perizinan Berusaha Berbasis Risiko | Kerangka perizinan berusaha yang berlaku. | Tentukan KBLI, tingkat risiko, NIB/perizinan dan PB UMKU yang sesuai dengan model Gicomm; jangan mengasumsikan pendaftaran produk teknologi saja sudah memenuhi semua izin usaha. |
| UU 7/2014 tentang Perdagangan sebagaimana diubah, antara lain, melalui UU 6/2023 | Payung hukum kegiatan perdagangan. | Dibaca bersama aturan PMSE dan perizinan terbaru. |

## 2. Ketentuan PMSE yang diterjemahkan ke fitur

### Biaya dan perjanjian Seller
Permendag 19/2026 Pasal 14 mewajibkan biaya yang dikenakan PPMSE kepada Pedagang diinformasikan secara transparan, mudah dipahami, dan mudah terlihat. Biaya yang disepakati perlu dituangkan dalam perjanjian tertulis dan/atau kontrak elektronik, dapat diunduh kedua pihak, dan perubahan perjanjian memerlukan mekanisme persetujuan yang sesuai. Karena itu, sebelum komisi, listing fee, atau biaya transaksi dihidupkan, Gicomm harus memiliki:
- tabel biaya dengan nominal/persentase, dasar perhitungan dan contoh;
- kontrak Seller yang bisa dibaca dan diunduh;
- rekam versi persetujuan dan waktu persetujuan;
- pemberitahuan perubahan biaya dan jalur keberatan Seller.

### Iklan dan klaim produk
Pasal 31–33 Permendag 19/2026 mengatur substansi iklan elektronik, larangan informasi yang mengelabui konsumen, informasi keliru/tidak tepat, dan penanganan iklan yang melanggar. Implementasi:
- judul, overview, harga, versi, format, kuantitas/isi file, batas lisensi, kompatibilitas, dan preview harus konsisten;
- klaim pendapatan, keamanan, performa, garansi, sertifikasi, jumlah file, dan kompatibilitas harus punya dasar;
- materi iklan, diskon, rating dan testimonial tidak boleh palsu atau menyamarkan status demo;
- simpan versi listing yang dipublikasikan dan catatan perubahan Seller.

### Kontrak, pesanan dan refund
Jika pembayaran akan diaktifkan, kontrak elektronik dan halaman konfirmasi wajib mengidentifikasi pihak yang berkontrak, produk/layanan, harga total dan biaya, pajak bila relevan, cara pembayaran, pemenuhan digital, pembatalan, refund, dukungan, dan mekanisme pengaduan. Hindari klausul mutlak “semua produk digital tidak dapat dikembalikan” yang dapat mengurangi hak konsumen. Untuk saat ini, UI Gicomm harus tetap menyatakan checkout hanya preview dan tidak mengumpulkan pembayaran produksi.

## 3. Pelindungan data pribadi

UU PDP mengharuskan pemrosesan dengan tujuan yang sah dan dijelaskan, serta memperhatikan prinsip pemrosesan. Pada Gicomm, matriks data harus memetakan:
- **Akun:** email, username, display name, hash kata sandi, sesi.
- **Profil publik:** avatar, bio, situs, dan nama tampilan yang dipilih untuk dipublikasi.
- **UGC/listing:** title, description, harga, file manifest, asset, lisensi, status dan hasil moderasi.
- **Komunikasi:** percakapan, pesan, lampiran, report, dan metadata keamanan.
- **Interaksi:** wishlist, ulasan, seller application, consent policy.
- **Teknis:** IP, user-agent, session identifiers, timestamp, audit/security logs.
- **Transaksi:** hanya jika payment/order flow produksi telah aktif.

Perlu ada pemetaan tujuan dan dasar pemrosesan per kategori, periode retensi, akses internal, vendor/prosesor, lokasi data, transfer lintas negara, dan penghapusan dari backup. Hak subjek data mencakup permintaan akses/koreksi, penghentian atau pembatasan pemrosesan, penarikan persetujuan, penghapusan/pemusnahan dan hak lain yang ditentukan UU PDP. Pasal 46 UU PDP mengatur notifikasi tertulis kegagalan pelindungan data paling lambat 3 x 24 jam kepada subjek data dan lembaga sesuai syarat pasalnya.

## 4. Kekayaan intelektual dan UGC

Putusan MK 84/PUU-XXI/2023 penting untuk platform berbasis UGC karena menyatakan Pasal 10 UU Hak Cipta tidak mempunyai kekuatan mengikat sepanjang tidak dimaknai mencakup pengelola tempat perdagangan dan/atau platform layanan digital berbasis UGC yang membiarkan penjualan, penayangan, dan/atau penggandaan barang hasil pelanggaran Hak Cipta/Hak Terkait.

Sebelum listing aktif, Seller menyatakan hak/izin atas semua elemen produk. Gicomm membutuhkan mekanisme:
1. formulir laporan dengan product ID/URL, identitas pelapor, dasar hak dan pernyataan itikad baik;
2. antrean review, bukti, timestamp, dan jejak tindakan;
3. tindakan sementara yang proporsional untuk dugaan pelanggaran yang kredibel;
4. notifikasi kepada Seller dan kesempatan memberi bukti/banding;
5. aturan repeat infringer dan eskalasi kepada otoritas bila diwajibkan.

## 5. PSE dan izin usaha

FAQ dan panduan resmi Komdigi menyatakan kriteria PSE Lingkup Privat mencakup antara lain portal, situs atau aplikasi yang digunakan untuk penawaran/perdagangan barang/jasa, layanan transaksi keuangan, serta pengiriman muatan digital berbayar melalui jaringan. Model Gicomm perlu dinilai pada kriteria ini sebelum membuka perdagangan/unduhan berbayar. Tentukan siapa badan usaha/perorangan pengelolanya, NIB/KBLI dan perizinan berbasis risiko yang relevan, serta proses pendaftaran PSE yang berlaku. Keputusan final perlu dikonfirmasi oleh konsultan hukum/perizinan berdasarkan detail bisnis.

## 6. Kesesuaian saat ini dan penghambat peluncuran

| Area | Status implementasi yang dapat dibuktikan dari repository | Penghambat sebelum produksi |
|---|---|---|
| Identitas pihak/pengelola | Kebijakan memiliki placeholder eksplisit. | Isi nama legal pengelola, alamat, email, dan kedudukan hukum sebenarnya. |
| Seller fees/commission | Belum aktif. | Tampilkan biaya, buat kontrak elektronik yang dapat diunduh, dan simpan persetujuan/versi. |
| Checkout/order/payout/refund | Hanya preview; belum aktif. | Bangun order lifecycle dan refund policy yang sesuai hukum sebelum menerima uang. |
| Data controller/vendor | Kebijakan menjelaskan kategori dan tujuan secara draft. | Verifikasi controller, processor, kontrak, lokasi data, subprocessor dan transfer internasional. |
| Retensi/hak subjek | Prinsip dijelaskan; periode spesifik tidak dikarang. | Tetapkan schedule per data store, backup, log, pesan, dan transaksi; buat DSAR process dan contact. |
| PSE/perizinan | Belum dapat dinilai dari front-end code. | Lakukan analisis KBLI/izin berbasis risiko dan pendaftaran PSE sesuai model nyata. |
| Hak cipta/UGC | Seller rules dan larangan umum dimasukkan. | Operasikan notice-and-takedown, counter-notice/banding, repeat-infringer workflow, dan audit. |
| Safety scanner | Regex-based initial screening for threat/intimidation in product text, metadata and review text. | Bukan semantik/AI dan dapat false-negative/positive; perlu human moderation, report workflow, audit, dan escalation. |
| Ulasan | Role-based API accepts one review per account/product for API-backed product, no seller self-review; verified purchase is false until order verification exists. Demo review is local. | Satukan Supabase catalog identity dan API account identity; jangan menampilkan verified purchase sebelum order model terhubung. |

## 7. Sumber resmi

- [Permendag 19/2026 — JDIH Kemendag (metadata/status)](https://jdih.kemendag.go.id/peraturan/peraturan-menteri-perdagangan-republik-indonesia-nomor-19-tahun-2026-tentang-penyelenggaraan-usaha-perdagangan-melalui-sistem-elektronik-1)
- [Permendag 19/2026 — naskah PDF resmi JDIH Kemendag](https://jdih.kemendag.go.id/pdf/Regulasi/2026/PERMENDAG%2019%20TAHUN%202026.pdf)
- [Permendag 19/2026 — JDIH BPK](https://peraturan.bpk.go.id/Details/351720/permendag-no-19-tahun-2026)
- [PP 80/2019 — JDIH BPK](https://peraturan.bpk.go.id/Details/126143/pp-no-80-tahun-2019)
- [PP 71/2019 — JDIH BPK](https://peraturan.bpk.go.id/Details/122030/pp-no-71-tahun-2019)
- [UU 27/2022 — JDIH BPK](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022)
- [UU 8/1999 — JDIH BPK](https://peraturan.bpk.go.id/Details/45288/uu-no-8-tahun-1999)
- [UU 28/2014 — JDIH BPK](https://peraturan.bpk.go.id/Details/38690/uu-no-28-tahun-2014)
- [Putusan MK 84/PUU-XXI/2023 — direktori putusan MK](https://www.mkri.id/perkara/persidangan/putusan?jenis=PUU&page=1&perPage=50&search=84%2FPUU-XXI%2F2023)
- [UU 1/2024 — JDIH BPK](https://peraturan.bpk.go.id/Details/274494/uu-no-1-tahun-2024)
- [PP 17/2025 — JDIH BPK](https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025)
- [PP 28/2025 — JDIH BPK](https://peraturan.bpk.go.id/Details/319773/pp-no-28-tahun-2025)
- [UU 7/2014 — JDIH BPK](https://peraturan.bpk.go.id/Details/38584/uu-no-7-tahun-2014)
- [Kriteria pendaftaran PSE Lingkup Privat — Komdigi](https://pse.komdigi.go.id/panduan/kriteria-pendaftaran-pse-lingkup-privat)

**Catatan pemeliharaan:** daftar ini harus ditinjau berkala untuk peraturan pelaksana, aturan sektoral, status peraturan, dan keputusan otoritas yang mungkin berubah. Jangan menjadikan ringkasan ini pengganti pembacaan naskah resmi.
