import { FILLER_WINDOW_SEC, LEVELS, TEXT_MODE_WORD_LIMIT, type Level } from "@/lib/config";

/** Token ragu: "eee", "emm", "hmm", "anu", "apa ya", "eh". */
const FILLER_RE = /\b(e{2,}h*|eh+|e+m+|hm+|um+|uh+|anu|apa\s+ya|ehm+)\b/gi;

export function countFillers(text: string) {
  return (text.match(FILLER_RE) || []).length;
}

export type Trigger = "durasi" | "ragu" | "kata" | null;

/**
 * Detektor selaan di browser (cepat dan deterministik).
 * Durasi dihitung sejak mahasiswa mulai bicara; "eee" dihitung dalam jendela geser 30 detik.
 * Deteksi keluar topik (Haiku) belum ada di simulasi.
 */
export class InterruptDetector {
  private fillerTimes: number[] = [];
  private lastFillerCount = 0;
  private startedAt: number | null = null;

  constructor(private level: Level) {}

  /** Panggil saat suara mahasiswa pertama kali terdeteksi. */
  markStart(now: number) {
    if (this.startedAt === null) this.startedAt = now;
  }

  get speakingSec() {
    return this.startedAt === null ? 0 : (performance.now() - this.startedAt) / 1000;
  }

  /** Masukkan transkrip berjalan; token ragu baru dicatat waktunya. */
  feed(transcript: string, now: number) {
    const n = countFillers(transcript);
    for (let i = this.lastFillerCount; i < n; i++) this.fillerTimes.push(now);
    this.lastFillerCount = Math.max(this.lastFillerCount, n);
  }

  fillersInWindow(now: number) {
    return this.fillerTimes.filter((t) => now - t <= FILLER_WINDOW_SEC * 1000).length;
  }

  check(now: number): Trigger {
    const cfg = LEVELS[this.level];
    if (this.startedAt !== null && (now - this.startedAt) / 1000 >= cfg.cutSec) return "durasi";
    if (cfg.fillerMax !== null && this.fillersInWindow(now) >= cfg.fillerMax) return "ragu";
    return null;
  }
}

/** Mode teks: selaan hanya dipicu panjang jawaban. */
export function textTrigger(words: number): Trigger {
  return words > TEXT_MODE_WORD_LIMIT ? "kata" : null;
}
