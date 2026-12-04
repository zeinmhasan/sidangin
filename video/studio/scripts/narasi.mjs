/**
 * Membuat narasi video dari ElevenLabs beserta timestamp per kata (untuk takarir).
 *   npm run narasi            hanya segmen yang berubah
 *   npm run narasi -- --semua buat ulang semuanya
 * Hasil: public/narasi/<id>.mp3 dan src/data/narasi.json (durasi + kata + waktu).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = process.env.VOICE_ID_NARATOR;
const MODEL = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
if (!KEY || !VOICE) {
  console.error("ELEVENLABS_API_KEY atau VOICE_ID_NARATOR belum diisi di .env.local");
  process.exit(1);
}
const SETTINGS = { stability: 0.42, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true };

const segmen = JSON.parse(readFileSync("src/data/segmen.json", "utf8"));
const OUT = join("public", "narasi");
const DATA = join("src", "data", "narasi.json");
mkdirSync(OUT, { recursive: true });
const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : {};
const semua = process.argv.includes("--semua");

/** Gabungkan waktu per karakter menjadi waktu per kata. */
function words(al) {
  const out = [];
  let cur = null;
  al.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) out.push(cur), (cur = null);
      return;
    }
    if (!cur) cur = { w: "", s: al.character_start_times_seconds[i], e: 0 };
    cur.w += ch;
    cur.e = al.character_end_times_seconds[i];
  });
  if (cur) out.push(cur);
  return out;
}

let made = 0;
for (let i = 0; i < segmen.length; i++) {
  const sg = segmen[i];
  const hash = createHash("sha1").update(`${MODEL}|${VOICE}|${JSON.stringify(SETTINGS)}|${sg.teks}`).digest("hex").slice(0, 12);
  const file = join(OUT, `${sg.id}.mp3`);
  if (!semua && data[sg.id]?.hash === hash && existsSync(file)) continue;

  process.stdout.write(`… ${sg.id.padEnd(7)}`);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      text: sg.teks,
      model_id: MODEL,
      voice_settings: SETTINGS,
      previous_text: segmen[i - 1]?.teks,
      next_text: segmen[i + 1]?.teks,
    }),
  });
  if (!res.ok) {
    console.error(`\n✗ ${sg.id}: ${res.status} ${await res.text()}`);
    process.exit(1);
  }
  const j = await res.json();
  writeFileSync(file, Buffer.from(j.audio_base64, "base64"));
  const w = words(j.alignment);
  data[sg.id] = { hash, teks: sg.teks, durasi: w.length ? w[w.length - 1].e : 0, kata: w };
  writeFileSync(DATA, JSON.stringify(data, null, 1));
  made++;
  console.log(` ✓ ${data[sg.id].durasi.toFixed(1)} dtk`);
}

const total = segmen.reduce((a, s) => a + (data[s.id]?.durasi ?? 0), 0);
console.log(`\n${made} segmen dibuat. Total narasi ${total.toFixed(1)} dtk.`);
