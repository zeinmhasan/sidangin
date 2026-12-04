# Sidangin — prototipe

Simulasi sidang skripsi dengan tiga penguji AI. Ini prototipe frontend untuk video demo dan presentasi. Semua data disimpan di localStorage browser, dan tidak ada backend.

## Menjalankan

```bash
pnpm install
pnpm dev          # buka http://localhost:3000
```

- Pakai **Chrome atau Edge**. Takarir suara memakai Web Speech API, yang tidak ada di Firefox.
- Pakai **headset** saat sidang suara supaya suara penguji tidak tertangkap mikrofon.
- Tanpa mikrofon atau Web Speech, ruang sidang otomatis memakai jawaban naskah contoh. Mode **Teks** di layar "Atur sidang" juga bisa dipakai.

## Suara penguji (ElevenLabs)

Selama mp3 belum ada, aplikasi memakai suara browser. Untuk memakai suara ElevenLabs:

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `ELEVENLABS_API_KEY` dan tiga `VOICE_ID_*` (Ketua, Metodologi, Substansi).
3. Jalankan `pnpm suara`. Hasilnya `public/audio/*.mp3` dan `manifest.json`, dan aplikasi otomatis memakainya.
   - Hanya baris yang berubah yang dibuat ulang. Untuk membuat ulang semuanya, jalankan `pnpm suara --semua`.
   - Teks yang diucapkan penguji ada di `lib/sidang/naskah.ts`.

Jangan commit `.env.local`.

## Akun demo

Di `/masuk`, langsung tekan **Masuk**. Akun yang dipakai adalah Dinda, yang sudah punya skripsi dan 4 sesi.

Sebelum merekam ulang, buka **Pengaturan → Data demo**:

- **Isi ulang data Dinda** mengembalikan data ke kondisi awal.
- **Mulai tanpa skripsi** menampilkan alur unggah dari nol.

## Pintasan di ruang sidang (untuk rekaman)

| Tombol | Fungsi |
|---|---|
| Spasi | selesai menjawab (mode suara) |
| P | penguji memotong sekarang |
| N | lewati kalimat penguji / akhiri giliran |
| S | jawab dengan naskah contoh (mode suara) |
| Esc | jeda (posisi tersimpan, bisa lanjut dari Beranda) |
| ? | tampilkan pintasan |

## Struktur singkat

- `app/` berisi semua halaman: beranda, peta rawan, pdf, unggah, sidang, rapor, latihan, siap, riwayat, pengaturan.
- `lib/sidang/` berisi mesin sidang:
  - naskah
  - suara
  - mikrofon
  - deteksi selaan (durasi, "eee", 120 kata di mode teks)
  - penilaian
- `lib/data/` berisi data contoh. `lib/store.ts` adalah "database" yang tersimpan di localStorage.
- `scripts/generate-voices.ts` adalah pembuat file suara.
