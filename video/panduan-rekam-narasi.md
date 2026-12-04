# Panduan rekam ulang narasi

Rekam tiap potongan sebagai file terpisah, lalu simpan di `video/aset/narasi-tim/<id>.mp3` (atau .wav/.m4a), misalnya `h1.mp3`.

Usahakan durasinya mendekati kolom **Durasi AI** (selisih ±10% masih aman). Dengarkan dulu versi AI di `video/studio/public/narasi/<id>.mp3` untuk menangkap temponya.

Tips:
- Rekam di ruangan yang sunyi, jarak mulut ke mikrofon sekitar sejengkal.
- Beri jeda hening sekitar setengah detik di awal dan akhir tiap file.
- Ucapkan "eee" seperti orang ragu, bukan dieja.

| # | ID | Muncul di | Durasi AI | Teks |
|---|---|---|---|---|
| 1 | `h1` | 0:00.5 | 5.5 dtk | Sidang skripsi cuma sekitar tiga puluh menit, tapi menentukan hasil kuliah bertahun-tahun. |
| 2 | `h2` | 0:06.3 | 4.7 dtk | Dan momen yang paling bikin panik adalah saat dosen memotong di tengah jawaban. |
| 3 | `h3` | 0:11.3 | 13.8 dtk | Masalahnya, hampir tidak ada tempat berlatih yang mirip aslinya. Dosen tidak sempat, teman terlalu sopan, dan chatbot cuma memberi daftar pertanyaan dalam bentuk teks, tanpa suara dan tanpa selaan. |
| 4 | `h4` | 0:25.4 | 5.2 dtk | Akibatnya, banyak mahasiswa baru pertama kali dipotong justru di sidang sungguhan. |
| 5 | `tim` | 0:33.3 | 4.8 dtk | Kami tim Mama Papa Bangga, dari Institut Teknologi Sepuluh Nopember. |
| 6 | `solusi` | 0:41.7 | 9.5 dtk | Karena itu kami membuat Sidangin, simulator sidang skripsi dengan tiga penguji AI yang bersuara, membaca skripsimu, dan berani memotongmu. |
| 7 | `ai0` | 0:52.2 | 2.0 dtk | Ada empat komponen AI di dalamnya. |
| 8 | `ai1` | 0:54.7 | 28.1 dtk | Pertama, Bedah Skripsi. Teks PDF diekstrak per halaman dan dipotong per bab, lalu model bahasa Claude mencari celah antar bab, seperti kesimpulan yang tidak menjawab rumusan masalah, atau klaim tanpa data. Setiap temuan wajib membawa kutipan dan nomor halaman, dan kode kami mengecek kutipan itu benar-benar ada di PDF. Kalau tidak ada, temuan dibuang, jadi AI tidak bisa mengarang. |
| 9 | `ai2` | 1:23.2 | 8.5 dtk | Kedua, tiga penguji dengan persona dan suara berbeda. Sebuah Moderator memutuskan siapa yang bertanya dan kapan jawaban dikejar. |
| 10 | `ai3` | 1:32.1 | 8.7 dtk | Ketiga, detektor selaan di browser yang memantau durasi jawaban, jumlah "eee", dan jawaban yang keluar topik. |
| 11 | `ai4` | 1:41.2 | 4.3 dtk | Keempat, Penilai yang memberi skor dengan rubrik lima dimensi. |
| 12 | `w1` | 1:46.8 | 11.2 dtk | Pengguna mendaftar, mengisi tanggal sidangnya, lalu menyetujui ketentuan privasi. Skripsi tidak dipakai untuk melatih model, dan bisa dihapus kapan saja. |
| 13 | `w2` | 1:58.5 | 4.9 dtk | Setelah PDF diunggah, lima tahap bedah berjalan, dan hasilnya… |
| 14 | `w3` | 2:04.2 | 24.1 dtk | Peta Rawan. Tiap bab menjadi pulau, dan tiap pin adalah titik lemah. Merah berarti risiko tinggi, dan garis merah putus-putus menandai logika yang putus antar bab. Pin paling rawan: sampel cuma tiga puluh orang, lengkap dengan pertanyaan yang kemungkinan keluar. Satu klik, dan PDF langsung melompat ke kutipan yang distabilo. |
| 15 | `w4` | 2:29.0 | 7.4 dtk | Pilih tingkat penguji, misalnya Killer, lalu mode suara atau teks, dan catat seberapa tegang kamu sekarang. |
| 16 | `w5a` | 2:42.1 | 10.2 dtk | Jawabanmu jadi takarir secara langsung, dan setiap "eee" dihitung. Di tingkat Killer, empat "eee" dalam tiga puluh detik sudah cukup untuk dipotong. |
| 17 | `w5b` | 2:59.8 | 5.4 dtk | Di mode teks, penguji menyela kalau jawaban lewat dari seratus dua puluh kata. |
| 18 | `w6` | 3:05.9 | 16.7 dtk | Setelah sidang, keluar rapor: skor total, lima dimensi rubrik, jumlah "eee" per menit, tempo bicara, dan berapa kali dipotong. Tiap pertanyaan punya kerangka jawaban ideal, lengkap dengan halaman buktinya di skripsimu sendiri. |
| 19 | `w7` | 3:23.1 | 11.1 dtk | Topik terlemah langsung bisa dilatih ulang selama lima menit. Di sini, skor dasar ukuran sampel naik dari dua koma empat menjadi empat, tanpa satu pun "eee". |
| 20 | `w8` | 3:34.9 | 7.7 dtk | Riwayat menunjukkan skor yang naik dan rasa tegang yang turun dari sesi ke sesi, sampai kamu benar-benar siap. |
| 21 | `f1` | 3:44.0 | 19.6 dtk | Prototipe ini sudah bisa dicoba dari awal sampai akhir di browser, dengan data contoh. Versi penuhnya memakai layanan yang sudah matang dan mendukung bahasa Indonesia: Claude untuk penalaran, Deepgram dan ElevenLabs untuk suara, serta Supabase untuk data yang hanya bisa diakses pemiliknya. |
| 22 | `f2` | 4:04.6 | 23.0 dtk | Dampaknya, mahasiswa menemukan titik lemah skripsinya sebelum dosen menemukannya, terbiasa dipotong sebelum hari H, dan bisa melihat perkembangannya dengan angka. Target kami, rasa tegang turun minimal dua poin setelah tiga sesi. Ke depannya, kampus bisa menyediakan Sidangin untuk semua mahasiswa tingkat akhir tanpa menambah beban dosen. |
| 23 | `tutup` | 4:28.7 | 6.9 dtk | Sidangin. Lebih baik dipotong AI hari ini, daripada panik di depan dosen besok. Terima kasih. |
