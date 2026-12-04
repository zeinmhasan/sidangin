import type { Dimensions, QueueItem, QuestionResult, Report } from "@/lib/data/types";
import { PERTANYAAN, type Pertanyaan } from "./naskah";
import { fmtShort, wordCount } from "@/lib/utils";

/**
 * Penilai simulasi. Di produk penuh, ketepatan isi, kelengkapan, dan argumentasi dinilai Claude
 * per jawaban. Di sini dihitung dari skor dasar naskah ditambah sinyal nyata dari jawabanmu:
 * panjang, "eee", dan selaan. Cara bicara selalu dihitung kode (PRD).
 */

export interface AnswerRecord {
  qid: string; // "pembuka" atau id pertanyaan
  text: string;
  durationSec: number;
  fillers: number;
  interrupted: boolean;
  /** Bagian jawaban setelah dipotong. */
  continuation?: boolean;
}

const QUEUE_TITLE: Record<string, QueueItem> = {
  "w-sampel": { title: "Dasar ukuran sampel", examiner: "metodologi", page: "42" },
  "w-loyalitas": { title: "Klaim loyalitas di kesimpulan", examiner: "ketua", page: "78" },
  "w-servqual": { title: "Dimensi SERVQUAL di pembahasan", examiner: "substansi", page: "14" },
  "w-kuesioner": { title: "Uji coba kuesioner", examiner: "metodologi", page: "45" },
};

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const r1 = (n: number) => Math.round(n * 10) / 10;

export function speechScore(fillerPerMin: number, wpm: number, interruptions: number) {
  let s = fillerPerMin < 2 ? 5 : fillerPerMin < 4 ? 4 : fillerPerMin < 7 ? 3 : fillerPerMin < 11 ? 2 : 1;
  if (wpm > 0 && (wpm < 95 || wpm > 175)) s -= 1;
  if (interruptions >= 2) s -= 1;
  return clamp(s, 1, 5);
}

export function totalScore(d: Dimensions) {
  return Math.round((d.isi * 0.3 + d.kelengkapan * 0.2 + d.argumentasi * 0.2 + d.struktur * 0.15 + d.bicara * 0.15) * 20);
}

function questionScore(p: Pertanyaan, parts: AnswerRecord[]) {
  const words = parts.reduce((a, r) => a + wordCount(r.text), 0);
  const fillers = parts.reduce((a, r) => a + r.fillers, 0);
  const cut = parts.some((r) => r.interrupted);
  let s = p.dasar;
  if (cut) s -= 1.0;
  if (words < 6) s -= 1.6;
  else if (words < 14) s -= 0.6;
  s -= Math.min(0.8, fillers * 0.08);
  return r1(clamp(s, 1, 5));
}

export function scoreSession(records: AnswerRecord[], questions: Pertanyaan[] = PERTANYAAN): Report {
  const talkSec = records.reduce((a, r) => a + r.durationSec, 0);
  const words = records.reduce((a, r) => a + wordCount(r.text), 0);
  const fillers = records.reduce((a, r) => a + r.fillers, 0);
  const interruptions = records.filter((r) => r.interrupted).length;
  const min = Math.max(talkSec / 60, 0.25);
  const fillerPerMin = r1(fillers / min);
  const wpm = talkSec > 3 ? Math.round(words / min) : 0;

  const asked = questions.filter((p) => records.some((r) => r.qid === p.id));
  const qr: QuestionResult[] = asked.map((p) => {
    const parts = records.filter((r) => r.qid === p.id);
    return {
      id: p.id,
      title: p.judul,
      examiner: p.penguji,
      score: questionScore(p, parts),
      interrupted: parts.some((r) => r.interrupted),
      answer: parts.map((r) => r.text).join(" … ").trim(),
      ideal: p.ideal,
    };
  });

  const avg = qr.length ? qr.reduce((a, q) => a + q.score, 0) / qr.length : 2;
  const dims: Dimensions = {
    isi: clamp(Math.round(avg + 0.4), 1, 5),
    kelengkapan: clamp(Math.round(avg - 0.3), 1, 5),
    argumentasi: clamp(Math.round(avg - 0.2), 1, 5),
    struktur: clamp(Math.round(4.2 - interruptions * 0.6), 1, 5),
    bicara: speechScore(fillerPerMin, wpm, interruptions),
  };

  const order: [keyof Dimensions, string][] = [
    ["bicara", "cara bicara"],
    ["kelengkapan", "kelengkapan jawaban"],
    ["argumentasi", "bukti dan alasan"],
    ["struktur", "struktur jawaban"],
    ["isi", "ketepatan isi"],
  ];
  const weakest = order.reduce((w, cur) => (dims[cur[0]] < dims[w[0]] ? cur : w), order[0]);
  const note = dims.isi >= 4 ? `Isi kuat. Yang menahan: ${weakest[1]}.` : `Yang paling perlu dilatih: ${weakest[1]}.`;

  const strengths: string[] = [];
  const pembuka = records.filter((r) => r.qid === "pembuka");
  const pembukaSec = pembuka.reduce((a, r) => a + r.durationSec, 0);
  if (pembuka.length && !pembuka.some((r) => r.interrupted) && pembukaSec > 0) strengths.push(`Pembuka ${fmtShort(pembukaSec)}`);
  if (qr.find((q) => q.id === "q-layanan" && q.score >= 3)) strengths.push("Data t = 3,12 tepat");
  const calm = records.some((r, i) => r.interrupted && records[i + 1]?.continuation && records[i + 1].fillers < Math.max(1, r.fillers));
  if (calm) strengths.push("Tenang setelah dipotong");
  if (!interruptions && qr.length) strengths.push("Tidak sekali pun dipotong");
  if (strengths.length < 2 && qr.some((q) => q.score >= 4)) strengths.push(`“${qr.find((q) => q.score >= 4)!.title}” dijawab kuat`);

  const seen = new Set<string>();
  const queue: QueueItem[] = [];
  for (const q of [...qr].sort((a, b) => a.score - b.score)) {
    const p = questions.find((x) => x.id === q.id);
    const w = p?.weaknessId;
    if (w && QUEUE_TITLE[w] && !seen.has(w)) {
      seen.add(w);
      queue.push(QUEUE_TITLE[w]);
    }
  }
  for (const k of Object.keys(QUEUE_TITLE)) {
    if (queue.length >= 3) break;
    if (!seen.has(k)) {
      seen.add(k);
      queue.push(QUEUE_TITLE[k]);
    }
  }

  // Batang "eee" per bagian sesi.
  const timeline = records.map((r) => Math.round((r.fillers / Math.max(r.durationSec / 60, 0.2)) * 10) / 10);
  while (timeline.length < 6) timeline.unshift(0);

  return {
    total: totalScore(dims),
    dims,
    fillerPerMin,
    wpm,
    interruptions,
    fillerTimeline: timeline.slice(-10),
    strengths: strengths.slice(0, 3),
    note,
    queue: queue.slice(0, 3),
    questions: qr,
  };
}
