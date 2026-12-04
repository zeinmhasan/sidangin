/**
 * Membuat file suara penguji sekali saja dari ElevenLabs.
 *
 *   1. Salin .env.example menjadi .env.local, isi ELEVENLABS_API_KEY dan tiga VOICE_ID_*.
 *   2. Jalankan: pnpm suara          (hanya baris yang berubah yang dibuat ulang)
 *               pnpm suara --semua  (buat ulang semuanya)
 *
 * Hasil: public/audio/<id>.mp3 + public/audio/manifest.json.
 * Aplikasi otomatis memakai mp3 ini; baris yang belum ada memakai suara browser.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SEMUA_BARIS, type PengujiId } from "../lib/sidang/naskah.ts";

const OUT = join(process.cwd(), "public", "audio");
const MANIFEST = join(OUT, "manifest.json");
const KEY = process.env.ELEVENLABS_API_KEY;
const MODEL = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
const VOICE: Record<PengujiId, string | undefined> = {
  ketua: process.env.VOICE_ID_KETUA,
  metodologi: process.env.VOICE_ID_METODOLOGI,
  substansi: process.env.VOICE_ID_SUBSTANSI,
};
// Karakter suara: Ketua berat dan pelan, Metodologi tegas, Substansi hangat.
const SETTINGS: Record<PengujiId, { stability: number; similarity_boost: number; style: number; speed: number }> = {
  ketua: { stability: 0.6, similarity_boost: 0.8, style: 0.15, speed: 0.92 },
  metodologi: { stability: 0.45, similarity_boost: 0.8, style: 0.35, speed: 1.05 },
  substansi: { stability: 0.5, similarity_boost: 0.8, style: 0.25, speed: 1.0 },
};

if (!KEY) {
  console.error("ELEVENLABS_API_KEY belum diisi di .env.local");
  process.exit(1);
}
const missing = (Object.keys(VOICE) as PengujiId[]).filter((k) => !VOICE[k]);
if (missing.length) {
  console.error(`VOICE_ID belum diisi untuk: ${missing.join(", ")}`);
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
const manifest: Record<string, { file: string; hash: string }> = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const all = process.argv.includes("--semua");

let made = 0;
for (const line of SEMUA_BARIS) {
  const voice = VOICE[line.penguji]!;
  const hash = createHash("sha1").update(`${MODEL}|${voice}|${JSON.stringify(SETTINGS[line.penguji])}|${line.teks}`).digest("hex").slice(0, 12);
  const file = `${line.id}.mp3`;
  if (!all && manifest[line.id]?.hash === hash && existsSync(join(OUT, file))) continue;

  process.stdout.write(`… ${line.penguji.padEnd(10)} ${line.id}`);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text: line.teks,
      model_id: MODEL,
      // language_code hanya didukung model v2.5 dan v3.
      ...(/v2_5|v3/.test(MODEL) ? { language_code: "id" } : {}),
      voice_settings: SETTINGS[line.penguji],
    }),
  });
  if (!res.ok) {
    console.error(`\n✗ ${line.id}: ${res.status} ${await res.text()}`);
    process.exit(1);
  }
  writeFileSync(join(OUT, file), Buffer.from(await res.arrayBuffer()));
  manifest[line.id] = { file, hash };
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
  made++;
  console.log("  ✓");
}

console.log(made ? `\n${made} file suara dibuat di public/audio/.` : "Semua file suara sudah terbaru.");
