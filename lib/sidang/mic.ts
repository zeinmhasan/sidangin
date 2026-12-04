"use client";

/**
 * Mikrofon mahasiswa.
 * - Level suara (untuk gelombang dan deteksi diam) dari Web Audio AnalyserNode.
 * - Transkrip langsung dari Web Speech API (Chrome/Edge, bahasa id-ID).
 * Di produk penuh, bagian transkrip diganti Deepgram Nova-3 streaming (PRD).
 */

type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function getSR(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const speechSupported = () => !!getSR();

let stream: MediaStream | null = null;
let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;

export async function requestMic(): Promise<boolean> {
  try {
    if (!stream || stream.getTracks().every((t) => t.readyState === "ended")) {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function micPermission(): Promise<"granted" | "denied" | "prompt"> {
  try {
    const p = await navigator.permissions.query({ name: "microphone" as PermissionName });
    return p.state;
  } catch {
    return "prompt";
  }
}

function ensureAnalyser() {
  if (!stream) return null;
  if (!ctx) {
    ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.6;
    src.connect(analyser);
  }
  if (ctx.state === "suspended") ctx.resume();
  return analyser;
}

/** Level 0–1 saat ini. */
export function readLevel(): number {
  const a = ensureAnalyser();
  if (!a) return 0;
  const buf = new Uint8Array(a.fftSize);
  a.getByteTimeDomainData(buf);
  let sum = 0;
  for (const v of buf) {
    const x = (v - 128) / 128;
    sum += x * x;
  }
  return Math.min(1, Math.sqrt(sum / buf.length) * 4);
}

export interface Listener {
  stop: () => void;
}

/**
 * Mulai mendengarkan satu giliran jawaban.
 * onText dipanggil dengan (teks final terkumpul, teks interim).
 */
export function listen(onText: (finalText: string, interim: string) => void, onError?: (e: string) => void): Listener {
  const Ctor = getSR();
  let active = true;
  let finalText = "";
  let rec: SR | null = null;

  const startRec = () => {
    if (!Ctor || !active) return;
    rec = new Ctor();
    rec.lang = "id-ID";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText = (finalText + " " + r[0].transcript).trim();
        else interim += r[0].transcript;
      }
      onText(finalText, interim.trim());
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "network") {
        active = false;
        onError?.(e.error);
      }
    };
    // Chrome menghentikan pengenalan setelah diam beberapa detik: nyalakan lagi selama giliran masih berjalan.
    rec.onend = () => {
      if (active) setTimeout(startRec, 120);
    };
    try {
      rec.start();
    } catch {
      /* sudah berjalan */
    }
  };

  ensureAnalyser();
  startRec();

  return {
    stop: () => {
      active = false;
      try {
        rec?.abort();
      } catch {
        /* abaikan */
      }
    },
  };
}
