"use client";

import { BROWSER_VOICE } from "@/lib/config";
import type { Baris } from "./naskah";

/**
 * Pemutar suara penguji.
 * 1. Pakai mp3 rekaman ElevenLabs di /audio/<id>.mp3 bila ada (lihat `pnpm suara`).
 * 2. Kalau belum ada, pakai suara browser (speechSynthesis, id-ID) dengan nada berbeda per penguji.
 * 3. Kalau tidak ada keduanya, cukup tunggu sesuai panjang kalimat agar animasi tetap jalan.
 */

type Manifest = Record<string, { file: string; hash: string }>;
let manifestPromise: Promise<Manifest> | null = null;

export function loadManifest(): Promise<Manifest> {
  if (!manifestPromise) {
    manifestPromise = fetch("/audio/manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return manifestPromise;
}

const cache = new Map<string, HTMLAudioElement>();

/** Muat mp3 lebih awal agar jeda sebelum penguji bicara pendek. */
export async function preload(lines: Baris[]) {
  const m = await loadManifest();
  for (const l of lines) {
    if (m[l.id] && !cache.has(l.id)) {
      const a = new Audio(`/audio/${m[l.id].file}`);
      a.preload = "auto";
      cache.set(l.id, a);
    }
  }
}

export type AudioSource = "rekaman" | "browser" | "diam";

export async function audioSource(): Promise<AudioSource> {
  const m = await loadManifest();
  if (Object.keys(m).length) return "rekaman";
  return typeof window !== "undefined" && "speechSynthesis" in window ? "browser" : "diam";
}

export interface Playback {
  done: Promise<void>;
  stop: () => void;
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "id-ID") ?? voices.find((v) => v.lang.startsWith("id"));
}

export function speak(line: Baris, onStart?: () => void): Playback {
  let stopped = false;
  let stopFn = () => {};

  const done = (async () => {
    const m = await loadManifest();
    if (stopped) return;

    if (m[line.id]) {
      const a = cache.get(line.id) ?? new Audio(`/audio/${m[line.id].file}`);
      cache.set(line.id, a);
      a.currentTime = 0;
      await new Promise<void>((resolve, reject) => {
        const end = () => resolve();
        a.onended = end;
        a.onerror = () => reject(new Error("audio"));
        stopFn = () => {
          a.pause();
          end();
        };
        a.play().then(onStart, reject);
      });
      return;
    }

    if ("speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      synth.cancel();
      await new Promise<void>((resolve) => {
        const u = new SpeechSynthesisUtterance(line.teks);
        u.lang = "id-ID";
        const v = pickVoice();
        if (v) u.voice = v;
        u.pitch = BROWSER_VOICE[line.penguji].pitch;
        u.rate = BROWSER_VOICE[line.penguji].rate;
        let started = false;
        u.onstart = () => {
          started = true;
          onStart?.();
        };
        u.onend = () => resolve();
        u.onerror = () => resolve();
        stopFn = () => {
          synth.cancel();
          resolve();
        };
        synth.speak(u);
        // Beberapa browser tidak pernah memanggil onstart bila tidak ada suara.
        setTimeout(() => {
          if (!started && !stopped) {
            onStart?.();
            started = true;
          }
        }, 600);
        // Jaring pengaman bila onend tidak pernah datang.
        setTimeout(resolve, estimateMs(line.teks) + 4000);
      });
      return;
    }

    onStart?.();
    await new Promise<void>((resolve) => {
      const t = setTimeout(resolve, estimateMs(line.teks));
      stopFn = () => {
        clearTimeout(t);
        resolve();
      };
    });
  })();

  return {
    done,
    stop: () => {
      stopped = true;
      stopFn();
    },
  };
}

/** Perkiraan durasi bicara: ±2,6 kata per detik. */
export function estimateMs(text: string) {
  return Math.max(1500, (text.split(/\s+/).length / 2.6) * 1000);
}

/** Pemanasan speechSynthesis (daftar suara dimuat asinkron di Chrome). */
export function warmUp() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.getVoices();
  loadManifest();
}
