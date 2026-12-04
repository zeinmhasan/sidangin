import type { Level, Penguji } from "@/lib/config";

export type Risk = "high" | "medium" | "low";

export interface Profile {
  nickname: string;
  campus: string;
  studyProgram: string;
  degree: "S1" | "S2" | "S3";
  defenseDate: string; // YYYY-MM-DD
  email: string;
}

export interface Weakness {
  id: string;
  short: string;
  title: string;
  category: string; // "METODOLOGI · BAB III"
  risk: Risk;
  explanation: string;
  quote: string;
  page: string; // nomor halaman cetak
  question: string;
  examiner: Penguji;
  /** Posisi pin di peta (koordinat viewBox 1440×820). */
  x: number;
  y: number;
  dismissedAt?: string;
  dismissReason?: string;
}

export interface Chapter {
  name: string;
  bab: string;
  from: number;
  to: number;
}

export interface Thesis {
  id: string;
  title: string;
  shortTitle: string;
  fileName: string;
  sizeLabel: string;
  pageCount: number;
  uploadedAt: string; // ISO
  chapters: Chapter[];
  weaknesses: Weakness[];
}

export interface IdealPoint {
  teks: string;
  hlm: string;
}

export interface QuestionResult {
  id: string;
  title: string;
  examiner: Penguji;
  score: number; // 1–5, satu desimal
  interrupted: boolean;
  answer?: string;
  ideal: IdealPoint[];
}

export interface Dimensions {
  isi: number;
  kelengkapan: number;
  argumentasi: number;
  struktur: number;
  bicara: number;
}

export interface QueueItem {
  title: string;
  examiner: Penguji;
  page: string;
  done?: boolean;
}

export interface Report {
  total: number;
  dims: Dimensions;
  fillerPerMin: number;
  wpm: number;
  interruptions: number;
  /** Batang "eee" per menit sepanjang sesi, untuk grafik kecil. */
  fillerTimeline: number[];
  strengths: string[];
  note: string;
  queue: QueueItem[];
  questions: QuestionResult[];
}

export interface Turn {
  speaker: Penguji | "student";
  text: string;
  interrupted?: boolean;
  interruptReason?: "durasi" | "ragu" | "kata" | "manual";
  durationSec?: number;
  fillers?: number;
  at: number; // detik sejak sesi mulai
}

/** Posisi state machine untuk fitur Jeda. */
export interface SavedState {
  step: number;
  elapsedSec: number;
  interruptsUsed: number;
  records: {
    qid: string;
    text: string;
    durationSec: number;
    fillers: number;
    interrupted: boolean;
    continuation?: boolean;
  }[];
}

export interface FocusResult {
  before: number;
  after: number;
  fillerPerMin: number;
  fillerBefore: number;
  interruptions: number;
  interruptionsBefore: number;
  bestAnswer: string;
  topic: string;
  queue: QueueItem[];
  finishedAt: string;
}

export interface Session {
  id: string;
  no: number;
  thesisId: string;
  type: "full" | "focus";
  level: Level;
  mode: "voice" | "text";
  durationMin: number;
  status: "live" | "paused" | "closed";
  createdAt: string; // ISO
  tensionBefore: number;
  tensionAfter?: number;
  state?: SavedState;
  transcript: Turn[];
  report?: Report;
  focus?: FocusResult;
}
