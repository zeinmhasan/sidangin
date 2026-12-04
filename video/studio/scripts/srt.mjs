// Membuat file takarir out/sidangin-video.srt dari timeline yang sama dengan video.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build, captions } from "../src/timeline.ts";

const j = (p) => JSON.parse(readFileSync(p, "utf8"));
const N = j("src/data/narasi.json");
const { scenes } = build(N, j("src/data/rekaman.json"), j("src/data/audio-durasi.json"));
const ts = (s) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const srt = captions(N, scenes)
  .map((c, i) => `${i + 1}\n${ts(c.s)} --> ${ts(c.e)}\n${c.teks}\n`)
  .join("\n");
mkdirSync("out", { recursive: true });
writeFileSync("out/sidangin-video.srt", srt);
console.log("Takarir:", srt.split("\n\n").length, "baris → out/sidangin-video.srt");
