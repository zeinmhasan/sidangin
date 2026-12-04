export const APP_NAME = "Sidangin";

export type Level = "friendly" | "standard" | "killer";
export type Penguji = "ketua" | "metodologi" | "substansi";

/** Perilaku per tingkat (PRD: Desain sistem AI → Perilaku per tingkat). */
export const LEVELS: Record<
  Level,
  {
    label: string;
    upper: string;
    cutSec: number; // ambang selaan durasi
    fillerMax: number | null; // jumlah "eee" dalam jendela 30 detik; null = tidak menyela karena ragu
    chase: number; // maksimal pertanyaan lanjutan
    say: string;
  }
> = {
  friendly: {
    label: "Bersahabat",
    upper: "BERSAHABAT",
    cutSec: 150,
    fillerMax: null,
    chase: 1,
    say: "Pelan-pelan saja, saudara. Coba mulai dari tujuan.",
  },
  standard: {
    label: "Standar",
    upper: "STANDAR",
    cutSec: 90,
    fillerMax: 6,
    chase: 2,
    say: "Silakan jelaskan dasar pemilihan sampel.",
  },
  killer: {
    label: "Killer",
    upper: "KILLER",
    cutSec: 60,
    fillerMax: 4,
    chase: 3,
    say: "Itu bukan jawaban. Rumusnya apa?",
  },
};

export const FILLER_WINDOW_SEC = 30;
/** Mode teks: selaan saat jawaban melebihi jumlah kata ini (DESIGN.md). */
export const TEXT_MODE_WORD_LIMIT = 120;
/** Maksimal satu selaan per jawaban dan tiga per 10 menit. */
export const MAX_INTERRUPTS_PER_10MIN = 3;
/** tutup_sidang dipaksa saat sisa waktu kurang dari ini. */
export const FORCE_CLOSE_SEC = 90;
/** Jawaban dianggap selesai setelah diam selama ini (ms) — mode suara. */
export const SILENCE_END_MS = 2800;
/** Durasi Latihan Ulang Fokus. */
export const FOCUS_SEC = 5 * 60;

export const PENGUJI: Record<Penguji, { nama: string; upper: string; ini: string }> = {
  ketua: { nama: "Ketua Sidang", upper: "KETUA SIDANG", ini: "K" },
  metodologi: { nama: "Penguji Metodologi", upper: "PENGUJI METODOLOGI", ini: "M" },
  substansi: { nama: "Penguji Substansi", upper: "PENGUJI SUBSTANSI", ini: "S" },
};

/** Cadangan suara browser bila mp3 belum dibuat (pnpm suara). */
export const BROWSER_VOICE: Record<Penguji, { pitch: number; rate: number }> = {
  ketua: { pitch: 0.75, rate: 0.9 },
  metodologi: { pitch: 1.2, rate: 1.08 },
  substansi: { pitch: 0.95, rate: 1.0 },
};
