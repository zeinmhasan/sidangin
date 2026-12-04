/**
 * Menyalin aset ke public/ proyek video dan mencatat durasi audio penguji.
 *   npm run siapkan
 * Foto tim: taruh di ../aset/foto/<ahsani|zein|khosyi|keilada>.(jpg|png), otomatis dipakai.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const cp = (from, toDir, name) => {
  mkdirSync(toDir, { recursive: true });
  copyFileSync(from, join(toDir, name ?? from.split(/[\\/]/).pop()));
};

const FOOTAGE = ["01-jam-dinding", "02-begadang", "03b-lembar-ujian", "04-dua-penguji", "05b-stres-perpustakaan", "06-menutup-wajah"];
for (const f of FOOTAGE) cp(`../aset/footage/${f}.mp4`, "public/footage");
cp("../aset/musik/pembuka-epical-drums-02.mp3", "public/musik", "pembuka.mp3");
cp("../aset/musik/utama-deep-urban.mp3", "public/musik", "utama.mp3");
cp("../../screenshot-proposal/23b-sidang-teks-dipotong.png", "public/gambar", "teks-dipotong.png");

const durasi = {};
for (const f of readdirSync("../../public/audio").filter((x) => x.endsWith(".mp3"))) {
  cp(`../../public/audio/${f}`, "public/audio");
  durasi[`audio/${f}`] = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `public/audio/${f}`]).toString().trim();
}
writeFileSync("src/data/audio-durasi.json", JSON.stringify(durasi, null, 1));

const fonts = {
  "instrument-serif-400.woff2": "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
  "instrument-serif-400-italic.woff2": "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
  "geist-400.woff2": "@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff2",
  "geist-500.woff2": "@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff2",
  "geist-600.woff2": "@fontsource/geist-sans/files/geist-sans-latin-600-normal.woff2",
  "geist-mono-500.woff2": "@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2",
};
for (const [name, src] of Object.entries(fonts)) cp(join("node_modules", src), "public/fonts", name);

// Foto tim (opsional).
const tim = ["ahsani", "zein", "khosyi", "keilada"];
const foto = {};
for (const n of tim) {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const p = `../aset/foto/${n}.${ext}`;
    if (existsSync(p)) {
      cp(p, "public/foto", `${n}.${ext}`);
      foto[n] = `foto/${n}.${ext}`;
      break;
    }
  }
}
writeFileSync("src/data/foto.json", JSON.stringify(foto, null, 1));
console.log("Aset siap.", Object.keys(foto).length ? `Foto: ${Object.keys(foto).join(", ")}` : "Foto tim belum ada, pakai avatar inisial.");
