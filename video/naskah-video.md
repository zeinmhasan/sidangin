# Naskah Video Sidangin

Durasi target 4:45, batas keras 5:00. Narasi dibaca dengan tempo santai, sekitar 140 kata per menit.

Isi yang wajib ada ditandai di kolom terakhir tabel ini.

| Babak | Waktu | Durasi | Ketentuan yang dipenuhi |
|---|---|---|---|
| 1. Pembuka dan masalah | 0:00–0:45 | 45 dtk | Perkenalan tim, konteks masalah |
| 2. Solusi dan cara kerja AI | 0:45–1:45 | 60 dtk | Solusi, cara kerja teknologi AI |
| 3. Walkthrough prototipe | 1:45–3:50 | 125 dtk | Walkthrough alur penggunaan |
| 4. Feasibility dan dampak | 3:50–4:35 | 45 dtk | Feasibility, dampak |
| 5. Penutup | 4:35–4:45 | 10 dtk | |

Keterangan:
- **VO** adalah narasi yang dibacakan anggota tim.
- **AUDIO APLIKASI** adalah suara penguji yang keluar dari aplikasi.
- **Nomor gambar** merujuk ke file di folder `screenshot-proposal/`. Untuk video, rekam layarnya langsung, karena screenshot hanya acuan.

---

## Babak 1 · Pembuka dan masalah (0:00–0:45)

Babak ini sepenuhnya footage stok, teks bergerak, dan foto tim. Tidak ada yang perlu direkam di depan kamera.

### 1.1 Masalah lewat footage (0:00–0:30)

Musik pelan dan agak tegang. Potongan footage berganti setiap 2–4 detik, mengikuti kalimat narasi.

| Waktu | Footage | Teks di layar |
|---|---|---|
| 0:00–0:04 | Close-up jarum jam dinding berdetak, atau timer ponsel berjalan | **30 menit** |
| 0:04–0:08 | Mahasiswa begadang di depan laptop, wajah diterangi layar | **bertahun-tahun** |
| 0:08–0:13 | Tangan memainkan pulpen dengan gugup di atas meja / kaki bergoyang di bawah meja | |
| 0:13–0:16 | Dari belakang: punggung beberapa orang berjas duduk di meja panjang (kesan dosen penguji) | |
| 0:16–0:24 | Tiga kartu teks muncul bergantian di atas footage ruang kelas kosong | Dosen tidak sempat · Teman terlalu sopan · Chatbot cuma teks |
| 0:24–0:30 | Mahasiswa menunduk dan menutup wajah, lalu layar mendadak hitam | **dipotong** (huruf merah, muncul tiba-tiba) |

> **VO:** Sidang skripsi cuma sekitar tiga puluh menit, tapi menentukan hasil kuliah bertahun-tahun. Dan momen yang paling bikin panik adalah saat dosen memotong di tengah jawaban. Masalahnya, hampir tidak ada tempat berlatih yang mirip aslinya. Dosen tidak sempat, teman terlalu sopan, dan chatbot cuma memberi daftar pertanyaan dalam bentuk teks, tanpa suara dan tanpa selaan. Akibatnya, banyak mahasiswa baru pertama kali dipotong justru di sidang sungguhan.

*Opsional: kalau tim punya data sendiri, misalnya hasil kuesioner ke teman seangkatan, tambahkan satu angka sebagai teks di layar beserta sumbernya. Jangan memakai angka tanpa sumber.*

### 1.2 Perkenalan tim (0:30–0:45)

**Visual (motion):** latar kertas `#F3EFE6`.
1. Nama tim muncul besar dengan Instrument Serif, lalu di bawahnya "Institut Teknologi Sepuluh Nopember".
2. Nama tim naik ke atas, lalu empat kartu foto masuk bergantian dari bawah, jaraknya sekitar 0,4 detik. Foto bisa dibuat hitam-putih, dengan nama dan peran di bawah tiap foto:
   - **M. Ahsani Rahman**, Ketua Tim
   - **Zein Muhammad Hasan**, Backend Developer
   - **M. Khosyi Syehab**, Frontend Developer
   - **Keilada Kaylie Arunee**, UI/UX Designer
3. Tahan sekitar 4 detik, lalu transisi ke landing page Sidangin.

> **VO:** Kami tim Mama Papa Bangga, dari Institut Teknologi Sepuluh Nopember.

Nama anggota cukup tampil di layar dan tidak perlu dibacakan, supaya hemat waktu. Sisa detiknya diisi musik.

---

## Babak 2 · Solusi dan cara kerja AI (0:45–1:45)

### 2.1 Solusi (0:45–0:55)

**Visual:** landing page Sidangin (gambar 01), dengan tiga penguji di meja.

> **VO:** Karena itu kami membuat Sidangin, simulator sidang skripsi dengan tiga penguji AI yang bersuara, membaca skripsimu, dan berani memotongmu.

### 2.2 Cara kerja AI (0:55–1:45)

**Visual:** slide diagram empat kotak berurutan, dan tiap kotak menyala saat dibahas:
`PDF skripsi → Bedah Skripsi → Panel Penguji + Moderator → Detektor Selaan → Penilai → Rapor`

> **VO:** Ada empat komponen AI di dalamnya.
>
> Pertama, Bedah Skripsi. Teks PDF diekstrak per halaman dan dipotong per bab, lalu model bahasa Claude mencari celah antar bab, seperti kesimpulan yang tidak menjawab rumusan masalah, atau klaim tanpa data. Setiap temuan wajib membawa kutipan dan nomor halaman, dan kode kami mengecek kutipan itu benar-benar ada di PDF. Kalau tidak ada, temuan dibuang, jadi AI tidak bisa mengarang.
>
> Kedua, tiga penguji dengan persona dan suara berbeda. Sebuah Moderator memutuskan siapa yang bertanya dan kapan jawaban dikejar.
>
> Ketiga, detektor selaan di browser yang memantau durasi jawaban, jumlah "eee", dan jawaban yang keluar topik.
>
> Keempat, Penilai yang memberi skor dengan rubrik lima dimensi.

---

## Babak 3 · Walkthrough prototipe (1:45–3:50)

Rekam satu alur tanpa putus, lalu potong di bagian loading.

### 3.1 Daftar dan onboarding (1:45–1:55)

**Visual:** gambar 03 → 04 → 06, dipercepat.

> **VO:** Pengguna mendaftar, mengisi tanggal sidangnya, lalu menyetujui ketentuan privasi. Skripsi tidak dipakai untuk melatih model, dan bisa dihapus kapan saja.

### 3.2 Unggah dan bedah (1:55–2:05)

**Visual:** gambar 08 → 09 → 10. Percepat bagian proses.

> **VO:** Setelah PDF diunggah, lima tahap bedah berjalan, dan hasilnya…

### 3.3 Peta Rawan dan bukti (2:05–2:28)

**Visual:** gambar 12, lalu klik "Mulai dari paling rawan" (gambar 13), lalu klik "Buka hlm. 42" (gambar 14).

> **VO:** …Peta Rawan. Tiap bab menjadi pulau, dan tiap pin adalah titik lemah. Merah berarti risiko tinggi, dan garis merah putus-putus menandai logika yang putus antar bab. Pin paling rawan: sampel cuma tiga puluh orang, lengkap dengan pertanyaan yang kemungkinan keluar. Satu klik, dan PDF langsung melompat ke kutipan yang distabilo.

### 3.4 Atur sidang (2:28–2:36)

**Visual:** gambar 15. Klik Killer, Suara, lalu geser slider tegang ke 8.

> **VO:** Pilih tingkat penguji, misalnya Killer, lalu mode suara atau teks, dan catat seberapa tegang kamu sekarang.

### 3.5 Ruang sidang dan selaan (2:36–3:08)

Ini **momen utama** video. Biarkan audio aplikasi terdengar jelas.

Tidak perlu ada yang bicara ke mikrofon. Begitu masuk ruang sidang, tekan **S** (naskah contoh). Jawaban mahasiswa yang bertele-tele akan muncul sendiri sebagai takarir kata demi kata, gelombang suaranya bergerak, dan penguji memotong otomatis setelah "eee" keempat.

**Visual:**
1. Penguji Metodologi bertanya (gambar 18).
2. Takarir jawaban muncul kata demi kata, dan penanda "eee ×2" naik (gambar 19). Zoom pelan ke takarir saat editing.
3. Penguji memotong, dengan garis merah dan label "DIPOTONG" (gambar 20).
4. Sisipkan 2 detik gambar 23b untuk mode teks.

> **AUDIO APLIKASI (Penguji Metodologi):** "Sampelnya tiga puluh dari seribu dua ratus orang. Kenapa tiga puluh?"

> **TAKARIR SAJA, tanpa suara:** "Eee… jadi waktu itu, eee, saya ikut saran kakak tingkat, emm, katanya minimal tiga puluh, lalu eee…"

> **AUDIO APLIKASI:** "Sebentar, saya potong. Intinya: rumus apa yang dipakai?"

> **VO (dibacakan saat takarir berjalan, sebelum penguji memotong):** Jawabanmu jadi takarir secara langsung, dan setiap "eee" dihitung. Di tingkat Killer, empat "eee" dalam tiga puluh detik sudah cukup untuk dipotong.

> **VO (setelah selaan, di atas gambar 23b):** Di mode teks, penguji menyela kalau jawaban lewat dari seratus dua puluh kata.

*Opsional: kalau ingin jawaban mahasiswa juga bersuara, buat satu klip dengan ElevenLabs dari teks takarir di atas, lalu tempel saat editing selaras dengan takarir. Tidak wajib, karena takarir dan penanda "eee" sudah cukup jelas.*

### 3.6 Rapor (3:08–3:26)

**Visual:** gambar 24. Gulir pelan ke bagian per pertanyaan dan antrean latihan.

> **VO:** Setelah sidang, keluar rapor: skor total, lima dimensi rubrik, jumlah "eee" per menit, tempo bicara, dan berapa kali dipotong. Tiap pertanyaan punya kerangka jawaban ideal, lengkap dengan halaman buktinya di skripsimu sendiri.

### 3.7 Latihan fokus (3:26–3:38)

**Visual:** gambar 25 (cukup 2 detik), lalu gambar 26.

> **VO:** Topik terlemah langsung bisa dilatih ulang selama lima menit. Di sini, skor dasar ukuran sampel naik dari dua koma empat menjadi empat, tanpa satu pun "eee".

### 3.8 Riwayat dan siap sidang (3:38–3:50)

**Visual:** gambar 28, lalu gambar 27 dengan stempel "SIAP SIDANG".

> **VO:** Riwayat menunjukkan skor yang naik dan rasa tegang yang turun dari sesi ke sesi, sampai kamu benar-benar siap.

---

## Babak 4 · Feasibility dan dampak (3:50–4:35)

### 4.1 Feasibility (3:50–4:12)

**Visual:** slide berisi logo layanan (Claude, Deepgram, ElevenLabs, Supabase, Vercel) dan dua angka target: "≤ 2,5 detik jeda suara" dan "≤ 90 detik bedah 80 halaman".

> **VO:** Prototipe ini sudah bisa dicoba dari awal sampai akhir di browser, dengan data contoh. Versi penuhnya memakai layanan yang sudah matang dan mendukung bahasa Indonesia: Claude untuk penalaran, Deepgram dan ElevenLabs untuk suara, serta Supabase untuk data yang hanya bisa diakses pemiliknya.

### 4.2 Dampak (4:12–4:35)

**Visual:** slide dampak dengan tiga baris: "Tahu titik lemah lebih dulu", "Terbiasa dipotong", "Tegang turun, terukur". Bisa ditampilkan bersama potongan grafik Riwayat.

> **VO:** Dampaknya, mahasiswa menemukan titik lemah skripsinya sebelum dosen menemukannya, terbiasa dipotong sebelum hari H, dan bisa melihat perkembangannya dengan angka. Target kami, rasa tegang turun minimal dua poin setelah tiga sesi. Ke depannya, kampus bisa menyediakan Sidangin untuk semua mahasiswa tingkat akhir tanpa menambah beban dosen.

---

## Babak 5 · Penutup (4:35–4:45)

**Visual:** hero landing page dengan tulisan "berani memotongmu.", logo Sidangin, lalu di bawahnya baris kecil "Tim Mama Papa Bangga · ITS" dan empat foto kecil dari adegan 1.2.

> **VO:** Sidangin. Lebih baik dipotong AI hari ini, daripada panik di depan dosen besok. Terima kasih.

---

## Catatan produksi

### Isian yang harus dilengkapi tim
- Kalimat perkiraan biaya per sesi di adegan 4.1 sudah dihapus. Kalau nanti angkanya sudah dihitung dari tabel "Perkiraan biaya" di PRD, tambahkan lagi di `studio/src/data/segmen.json` (segmen `f1`).
- Empat foto anggota, sebaiknya dengan latar polos dan rasio yang sama (misalnya 4:5).

### Footage stok (adegan 1.1)
Cari di situs footage gratis seperti Pexels atau Pixabay, lalu periksa lisensinya. Kata kunci yang bisa dicoba:
- `clock ticking close up`, `stopwatch timer`
- `student laptop night`, `tired student studying`
- `nervous hands pen`, `anxious leg shaking`
- `job interview panel back view`, `meeting table people`
- `empty classroom`
- `stressed student covering face`

Pilih footage yang warnanya bisa dibuat hangat dan agak pudar, supaya menyatu dengan warna kertas aplikasi. Hindari footage dengan teks atau logo yang terlihat jelas.

### Motion dan slide yang perlu dibuat
1. Teks bergerak di atas footage masalah (adegan 1.1).
2. Perkenalan tim: nama tim, kampus, dan empat kartu foto (adegan 1.2).
3. Diagram cara kerja AI: empat kotak yang menyala bergantian (adegan 2.2).
4. Feasibility dan dampak (adegan 4.1–4.2).

Pakai warna dan font aplikasi: latar kertas `#F3EFE6` atau tinta `#16181D`, aksen merah `#C8321E`, judul Instrument Serif, isi Geist.

### Persiapan rekaman layar
- Jalankan versi produksi: `pnpm build` lalu `pnpm start`, supaya tidak ada tanda dev Next.js.
- Buat suara penguji dulu dengan `pnpm suara` (lihat README), supaya suaranya natural dan tidak memakai suara browser.
- Pakai Chrome layar penuh (F11) di 1920×1080.
- Sebelum merekam, buka Pengaturan, lalu tekan "Isi ulang data Dinda".
- Di ruang sidang, tekan **S** supaya jawaban memakai naskah contoh. Mikrofon tidak dipakai sama sekali.
- Rekam layar dan audio sistem saja, misalnya dengan OBS. Mikrofon di OBS dimatikan.
- Saat mode naskah contoh aktif, ada label kecil "NASKAH CONTOH" di bar atas ruang sidang. Crop atau tutup label itu saat editing.
- Narasi (VO) direkam terpisah, lalu ditempel saat editing.

### Pintasan saat merekam ruang sidang

| Tombol | Fungsi |
|---|---|
| N | Lewati pembukaan Ketua yang panjang |
| S | Jawab dengan naskah contoh (tekan sekali di awal) |
| P | Paksa penguji memotong, kalau selaan otomatis tidak muncul |
| Esc | Jeda |

### Cara memastikan tidak lewat 5 menit
- Narasi (VO) berjumlah sekitar 530 kata, kira-kira 3:45 pada tempo 140 kata per menit. Ditambah suara penguji dari aplikasi, semua ucapan sekitar 3:55. Sisa sekitar 50 detik dipakai untuk musik di perkenalan tim, takarir yang berjalan, dan jeda visual.
- Kalau hasil edit lewat dari 4:50, potong dalam urutan ini: adegan 3.1 (onboarding), lalu kalimat mode teks di 3.5, lalu adegan 3.7.
- Adegan 1.1, 3.3, dan 3.5 jangan dipotong, karena itu inti cerita.
