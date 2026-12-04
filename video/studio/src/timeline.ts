/**
 * Timeline video: dihitung dari durasi narasi (narasi.json) dan penanda rekaman (rekaman.json).
 * Dipakai oleh komposisi Remotion dan skrip pembuat SRT, jadi tidak boleh memakai JSX.
 */
export const FPS = 30;

export type Kata = { w: string; s: number; e: number };
export type Narasi = Record<string, { durasi: number; teks: string; kata: Kata[] }>;
export type Rekaman = Record<string, { marks: Record<string, number>; audio: { kind: string; src: string; t: number }[] }>;
/** Potongan klip: detik `from`–`to` di rekaman diputar selama `dur` detik di adegan. */
export type Piece = { from: number; to: number; dur: number };
export type Vo = { id: string; at: number };
export type Sfx = { src: string; at: number; vol?: number };
export type Scene = {
  id: string;
  kind: "hook" | "tim" | "clip" | "ai" | "gambar" | "kelayakan" | "dampak" | "tutup";
  start: number;
  dur: number;
  vo: Vo[];
  clip?: string;
  pieces?: Piece[];
  sfx?: Sfx[];
  label?: string;
};

const GAP = 0.3;
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, "");

export function wordAt(N: Narasi, id: string, word: string, nth = 0): number {
  const hits = N[id].kata.filter((k) => norm(k.w).startsWith(word));
  return (hits[nth] ?? hits[0])?.s ?? 0;
}

export function build(N: Narasi, R: Rekaman, D: Record<string, number>) {
  const d = (id: string) => N[id].durasi;
  const scenes: Scene[] = [];
  let t = 0;
  const add = (s: Omit<Scene, "start">) => {
    scenes.push({ ...s, start: +t.toFixed(3) });
    t += s.dur;
  };
  const span = (clip: string, a: string | number, b: string | number, dur: number): Piece => {
    const m = R[clip].marks;
    return { from: typeof a === "number" ? a : m[a], to: typeof b === "number" ? b : m[b], dur };
  };
  /** Satu klip dengan satu narasi; klip dipercepat/diperlambat agar pas. */
  const clipScene = (id: string, clip: string, vo: string, a: string | number, b: string | number, label: string, pad = 0.55) => {
    const dur = d(vo) + pad;
    add({ id, kind: "clip", clip, dur, vo: [{ id: vo, at: 0.25 }], pieces: [span(clip, a, b, dur)], label });
  };

  /* Babak 1 · masalah lewat footage */
  {
    let x = 0.5;
    const vo: Vo[] = [];
    for (const id of ["h1", "h2", "h3", "h4"]) {
      vo.push({ id, at: x });
      x += d(id) + GAP;
    }
    add({ id: "hook", kind: "hook", dur: x - GAP + 1.9, vo });
  }
  add({ id: "tim", kind: "tim", dur: 0.7 + d("tim") + 3.4, vo: [{ id: "tim", at: 0.7 }] });

  /* Babak 2 · solusi dan cara kerja AI */
  clipScene("solusi", "landing", "solusi", "mulai", R.landing.marks.akhir - 0.3, "", 0.9);
  {
    let x = 0.4;
    const vo: Vo[] = [];
    for (const id of ["ai0", "ai1", "ai2", "ai3", "ai4"]) {
      vo.push({ id, at: x });
      x += d(id) + GAP + 0.1;
    }
    add({ id: "ai", kind: "ai", dur: x + 0.6, vo });
  }

  /* Babak 3 · walkthrough */
  clipScene("w1", "daftar", "w1", "mulai", R.daftar.marks.beranda + 1.2, "01 · Daftar & persetujuan privasi");
  clipScene("w2", "unggah", "w2", "mulai", R.unggah.marks.selesai + 1.2, "02 · Unggah & bedah skripsi", 0.8);
  {
    const m = R.peta.marks;
    const dur = d("w3") + 0.6;
    const at = 0.2;
    const tPin = at + wordAt(N, "w3", "pin", 1);
    const tSatu = at + wordAt(N, "w3", "satu");
    const a = Math.max(1.5, tPin - 0.7);
    const b = Math.max(a + 1.5, tSatu - 0.7);
    add({
      id: "w3", kind: "clip", clip: "peta", dur, vo: [{ id: "w3", at }], label: "03 · Peta Rawan & bukti di PDF",
      pieces: [span("peta", "mulai", m["klik-rawan"] - 0.4, a), span("peta", m["klik-rawan"] - 0.4, m["klik-hlm"] - 0.4, b - a), span("peta", m["klik-hlm"] - 0.4, m.akhir - 0.2, dur - b)],
    });
  }
  clipScene("w4", "atur", "w4", "mulai", R.atur.marks.akhir - 0.2, "04 · Atur sidang");
  {
    // Ruang sidang: pertanyaan dan selaan diputar normal, bagian jawaban diperlambat agar narasi muat.
    const m = R.sidang.marks;
    const q = R.sidang.audio.find((a) => a.kind === "play" && a.src.includes("q-sampel"))!;
    const a0 = q.t - 0.5;
    const A = span("sidang", a0, m.jawab, m.jawab - a0);
    const B = span("sidang", m.jawab, m.dipotong - 0.1, d("w5a") + 0.9);
    const C = span("sidang", m.dipotong - 0.1, m.akhir - 0.3, m.akhir - 0.3 - (m.dipotong - 0.1));
    const pieces = [A, B, C];
    const sfx: Sfx[] = R.sidang.audio
      .filter((e) => e.kind === "play" && /q-sampel|sela-sampel/.test(e.src))
      .map((e) => ({ src: e.src, at: mapTime(pieces, e.t), vol: 1 }));
    add({ id: "w5", kind: "clip", clip: "sidang", dur: A.dur + B.dur + C.dur, vo: [{ id: "w5a", at: A.dur + 0.35 }], pieces, sfx, label: "05 · Ruang sidang · tingkat Killer" });
  }
  add({ id: "w5b", kind: "gambar", dur: d("w5b") + 0.7, vo: [{ id: "w5b", at: 0.25 }], label: "05 · Mode teks: lewat 120 kata, dipotong" });
  clipScene("w6", "rapor", "w6", "mulai", R.rapor.marks.akhir - 0.3, "06 · Rapor");
  {
    const m = R.latihan.marks;
    const dur = d("w7") + 0.6;
    add({
      id: "w7", kind: "clip", clip: "latihan", dur, vo: [{ id: "w7", at: 0.25 }], label: "07 · Latihan fokus 5 menit",
      pieces: [span("latihan", "mulai", m.mulai + 4.2, 3.4), span("latihan", m.rapor - 0.3, m.akhir - 0.2, dur - 3.4)],
    });
  }
  {
    const m = R.riwayat.marks;
    const dur = d("w8") + 1.2;
    add({
      id: "w8", kind: "clip", clip: "riwayat", dur, vo: [{ id: "w8", at: 0.25 }], label: "08 · Riwayat & siap sidang",
      pieces: [span("riwayat", "mulai", m.siap - 0.1, dur * 0.5), span("riwayat", m.siap, m.akhir - 0.2, dur * 0.5)],
    });
  }

  /* Babak 4 · kelayakan dan dampak */
  add({ id: "f1", kind: "kelayakan", dur: d("f1") + 1.0, vo: [{ id: "f1", at: 0.5 }] });
  add({ id: "f2", kind: "dampak", dur: d("f2") + 1.0, vo: [{ id: "f2", at: 0.5 }] });

  /* Babak 5 · penutup */
  add({ id: "tutup", kind: "tutup", dur: d("tutup") + 4.6, vo: [{ id: "tutup", at: 0.6 }] });

  // Interval bicara (narasi + suara penguji), untuk menurunkan volume musik.
  const bicara: [number, number][] = [];
  for (const s of scenes) {
    for (const v of s.vo) bicara.push([s.start + v.at, s.start + v.at + d(v.id)]);
    for (const x of s.sfx ?? []) bicara.push([s.start + x.at, s.start + x.at + (D[x.src] ?? 3)]);
  }
  return { scenes, total: t, bicara };
}

export function mapTime(pieces: Piece[], clipT: number) {
  let acc = 0;
  for (const p of pieces) {
    if (clipT >= p.from && clipT <= p.to) return acc + ((clipT - p.from) / (p.to - p.from)) * p.dur;
    acc += p.dur;
  }
  return acc;
}

/** Takarir: kata narasi dikelompokkan menjadi baris pendek. */
export type Cue = { s: number; e: number; teks: string; kata: Kata[] };
export function captions(N: Narasi, scenes: Scene[]): Cue[] {
  const cues: Cue[] = [];
  for (const sc of scenes) {
    for (const v of sc.vo) {
      const base = sc.start + v.at;
      let cur: Kata[] = [];
      const flush = () => {
        if (!cur.length) return;
        cues.push({ s: base + cur[0].s, e: base + cur[cur.length - 1].e, teks: cur.map((k) => k.w).join(" "), kata: cur.map((k) => ({ ...k, s: base + k.s, e: base + k.e })) });
        cur = [];
      };
      for (const k of N[v.id].kata) {
        const len = cur.map((c) => c.w).join(" ").length;
        if (cur.length && (len + k.w.length > 46 || cur.length >= 8)) flush();
        cur.push(k);
        if (/[.,:;?!…]["”]?$/.test(k.w) && cur.length >= 3) flush();
      }
      flush();
    }
  }
  // Tahan sedikit setelah kata terakhir, tapi jangan menabrak baris berikutnya.
  for (let i = 0; i < cues.length; i++) {
    const next = cues[i + 1]?.s ?? Infinity;
    cues[i].e = Math.min(cues[i].e + 0.35, next - 0.02);
  }
  return cues;
}
