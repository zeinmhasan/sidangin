# Video Sidangin (Remotion)

Video proposal 4:40, 1920×1080, 30 fps. Videonya disusun dari kode, jadi setiap perubahan (suara, foto, teks) cukup dirender ulang.

## Urutan kerja

```bash
cd video/studio
npm install
npm run narasi    # narasi AI dari ElevenLabs + timestamp per kata (pakai .env.local di root)
npm run rekam     # rekam layar aplikasi; jalankan dulu `pnpm build && pnpm start -p 3123` di root
npm run siapkan   # salin footage, musik, suara penguji, font, dan foto tim ke public/
npm run studio    # pratinjau interaktif di browser
npm run render    # hasil: out/sidangin-video.mp4
npm run srt       # takarir terpisah: out/sidangin-video.srt
```

## Mengganti sesuatu

| Ingin mengganti | Caranya |
|---|---|
| Foto tim | Taruh `ahsani`, `zein`, `khosyi`, `keilada` (.jpg/.png) di `video/aset/foto/`, lalu `npm run siapkan` dan `npm run render`. |
| Teks narasi | Ubah `src/data/segmen.json`, lalu `npm run narasi`. Hanya segmen yang berubah yang dibuat ulang, jadi hemat kredit. |
| Suara narator | Ganti `VOICE_ID_NARATOR` di `.env.local`, lalu `npm run narasi -- --semua`. |
| Narasi rekaman sendiri | Lihat `video/panduan-rekam-narasi.md`. |
| Musik | Ganti file di `video/aset/musik/`, lalu `npm run siapkan`. |

## Struktur

- `src/timeline.ts`: posisi setiap adegan, dihitung dari durasi narasi dan penanda waktu rekaman.
- `src/scenes.tsx`: tampilan tiap adegan (footage pembuka, tim, diagram AI, klip aplikasi, kelayakan, dampak, penutup).
- `src/Video.tsx`: menyusun adegan, narasi, musik (volume turun otomatis saat ada suara), dan takarir.
- `scripts/rekam.mjs`: merekam aplikasi lewat screencast Chrome, mencatat kapan suara penguji diputar.

Lisensi: Remotion gratis untuk perorangan dan tim kecil. Footage dan musik dari Mixkit (lihat `video/aset/*/SUMBER.md`). Suara AI dari ElevenLabs paket gratis, yang mewajibkan atribusi; atribusinya ada di kredit akhir video.
