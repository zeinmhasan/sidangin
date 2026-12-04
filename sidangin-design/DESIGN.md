# Sidangin: catatan serah terima desain

Folder `screens/` berisi 21 mockup desain yang sudah disetujui, satu file HTML per layar. Gunakan file ini sebagai **acuan visual**, bukan kode produksi. Bangun ulang setiap layar dengan Next.js, Tailwind v4, dan Motion sesuai PRD.md.

Kanvas aslinya (hanya bisa dibuka pemiliknya): https://claude.ai/artifact/DatjFEvbeWAs468Zt3eE2S

## Cara membaca file mockup

- Markup ada di dalam `<x-dc>`, CSS ada di `<helmet><style>`, dan logika interaksi ada di `class Component` (`renderVals`, `state`).
- `{{ nama }}` adalah nilai yang dihitung di `renderVals()`.
- `<sc-for>` berarti perulangan, dan `<sc-if>` berarti kondisi.
- Tautan `X.dc.html` berarti navigasi ke layar X. Lihat peta route di bawah.
- Tag `<script src="./support.js">` hanya dipakai kanvas. Abaikan saja.

## Keputusan yang mengubah PRD

1. **Nama produk: Sidangin.** Isi `APP_NAME` dengan nama ini.
2. **Penguji memakai avatar ilustrasi berwajah.** Ini menggantikan aturan PRD "tidak memakai avatar AI berwajah". Ketiga karakter digambar dengan SVG, bisa berkedip dan bernapas, dan mulut bergerak saat berbicara. Penguji yang sedang bicara disorot lampu dan diberi cincin suara.
   - Ketua: bapak beruban dan berkacamata, berjas biru tua.
   - Metodologi: ibu berhijab dan berkacamata.
   - Substansi: dosen muda berambut ikal dan berjenggot.

   Jadikan tiga karakter ini komponen `ExaminerAvatar` dengan prop `speaking`, `dimmed`, dan `expression` (bersahabat, standar, atau killer).
3. **Ruang Sidang memakai teks takarir (caption), bukan log chat.** Hanya kalimat penguji yang aktif yang ditampilkan besar, ditambah satu baris ucapan mahasiswa. Transkrip lengkap tetap disimpan dan ditampilkan di Rapor dan Putar Ulang.
4. **Peta Rawan berbentuk peta interaktif.** Setiap bab menjadi pulau. Jalur argumen menghubungkan Bab I sampai Bab V. Celah logika antar bab digambar sebagai jalur merah yang putus. Titik lemah ditandai pin dengan label singkat. Saat pin diklik, kamera zoom ke pin itu dan panel detail muncul di kanan.
5. **Teks seminimal mungkin.** Gunakan angka besar, ikon, dan grafik. Teks panjang hanya untuk detail titik rawan.
6. **Mode teks:** selaan dipicu saat jawaban melebihi 120 kata (tebakan desain, sesuaikan di `lib/config.ts`).

## Token desain (tetap dari PRD)

paper `#F3EFE6` · ink `#16181D` · ink-soft `#5B5F68` · rule `#D9D2C3` · red-pen `#C8321E` · highlighter `#F2D65C` (opacity .45) · pass `#2F6B4F` · warning `#B8860B`.

Font: Instrument Serif untuk judul dan angka besar, Geist untuk UI, dan Geist Mono untuk nomor halaman, timer, dan skor. Easing `cubic-bezier(0.2, 0, 0, 1)`. Semua animasi wajib menghormati `prefers-reduced-motion`.

## Peta layar ke route

| File | Route |
| --- | --- |
| Landing.html | `/` |
| Masuk.html (tab masuk/daftar) | `/masuk`, `/daftar` |
| Onboarding.html | `/onboarding` |
| Beranda.html | `/beranda` |
| PilihSkripsi.html | `/skripsi/unggah` (jika sudah ada skripsi) |
| Unggah.html | `/skripsi/unggah` (progres bedah) |
| Main.html (Peta Rawan) | `/skripsi/[id]/peta-rawan` |
| PdfViewer.html | penampil PDF dari Peta Rawan |
| AturSidang.html | `/sidang/baru` |
| RuangSidang.html | `/sidang/[sessionId]` mode suara |
| SidangTeks.html | `/sidang/[sessionId]` mode teks |
| SidangJeda.html | state jeda + lanjutkan |
| Rapor.html | `/sidang/[sessionId]/rapor` |
| LatihanFokus.html | `/sidang/[sessionId]/latihan` |
| RaporMini.html | rapor setelah latihan fokus |
| Siap.html | layar penutup "Sudah siap" |
| Riwayat.html | `/riwayat` |
| Pengaturan.html | `/pengaturan` |
| States.html | empty, loading, error state |
| PutarUlang.html | NANTI: putar ulang rekaman |
| DashboardDosen.html | NANTI: dashboard dosen |

## Data dummy untuk seed

Dinda Prameswari, S1 Manajemen, Universitas Padjadjaran. Sidang 24 Des 2026.

Skripsi: "Pengaruh Kualitas Layanan dan Harga terhadap Kepuasan Pelanggan Kedai Kopi Lokal di Kota Bandung", 96 halaman.

Lima titik rawan, masing-masing dengan halaman, kutipan, dan pertanyaan penguji. Datanya ada di `renderVals` milik Main.html.

Empat sesi: skor 48, 55, 58, 66. Ketegangan sebelum/sesudah: 9/7, 8/6, 8/6, 8/5.

## Belum didesain

- Tawaran jeda dari Ketua saat mahasiswa panik.
- Halaman lupa kata sandi.
- Halaman 404.
- Layout HP (360 px) untuk halaman non-sidang.
