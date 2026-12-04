import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Cue } from "./timeline";

export const C = {
  paper: "#F3EFE6",
  sheet: "#FBF9F4",
  sand: "#E9E3D6",
  rule: "#D9D2C3",
  ink: "#16181D",
  inkSoft: "#5B5F68",
  night: "#22252C",
  slate: "#2A2D35",
  edge: "#3A3D46",
  ash: "#9A9EA8",
  fog: "#C9C5BC",
  red: "#C8321E",
  redSoft: "#F07A66",
  pass: "#2F6B4F",
  highlighter: "rgba(242,214,92,0.55)",
};
export const SERIF = "'Instrument Serif', Georgia, serif";
export const SANS = "'Geist', system-ui, sans-serif";
export const MONO = "'Geist Mono', ui-monospace, monospace";

const fonts = [
  { family: "Instrument Serif", url: "fonts/instrument-serif-400.woff2", weight: "400" },
  { family: "Instrument Serif", url: "fonts/instrument-serif-400-italic.woff2", weight: "400", style: "italic" },
  { family: "Geist", url: "fonts/geist-400.woff2", weight: "400" },
  { family: "Geist", url: "fonts/geist-500.woff2", weight: "500" },
  { family: "Geist", url: "fonts/geist-600.woff2", weight: "600" },
  { family: "Geist Mono", url: "fonts/geist-mono-500.woff2", weight: "500" },
];
for (const f of fonts) loadFont({ family: f.family, url: staticFile(f.url), weight: f.weight, style: f.style });

/** Nilai 0→1 yang muncul dengan pegas mulai detik `at` (relatif adegan). */
export function useIn(at: number, cfg: { damping?: number; dur?: number } = {}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(at * fps), fps, config: { damping: cfg.damping ?? 18, mass: 0.8 }, durationInFrames: cfg.dur ? Math.round(cfg.dur * fps) : undefined });
}
export function useSec() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
}
export const lerp = (v: number, a: number, b: number) => a + (b - a) * v;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Muncul: naik sedikit + memudar masuk. */
export function Rise({ at, children, dy = 26, style }: { at: number; children: ReactNode; dy?: number; style?: CSSProperties }) {
  const v = useIn(at);
  return <div style={{ opacity: v, transform: `translateY(${lerp(v, dy, 0)}px)`, ...style }}>{children}</div>;
}

export function Mono({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: "0.12em", textTransform: "uppercase", ...style }}>{children}</div>;
}

/** Simbol logo: tiga penguji di balik meja (opsi 4 · Panel Penguji). */
export function LogoMark({ size = 60, dark = false, ink }: { size?: number; dark?: boolean; ink?: string }) {
  const fg = ink ?? (dark ? C.paper : C.ink);
  const accent = dark ? C.redSoft : C.red;
  return (
    <svg viewBox="8 26 84 52" width={size * (84 / 52)} height={size}>
      <circle cx="25" cy="44" r="8.5" fill={fg} />
      <path d="M12 70V68A13 13 0 0 1 38 68V70Z" fill={fg} />
      <circle cx="75" cy="44" r="8.5" fill={fg} />
      <path d="M62 70V68A13 13 0 0 1 88 68V70Z" fill={fg} />
      <circle cx="50" cy="38" r="8.5" fill={accent} />
      <path d="M37 70V62A13 13 0 0 1 63 62V70Z" fill={accent} />
      <path d="M11.5 74H88.5" stroke={fg} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

/** Takarir otomatis dari timestamp kata ElevenLabs. Kata yang sedang diucapkan sedikit lebih terang. */
export function Captions({ cues }: { cues: Cue[] }) {
  const t = useSec();
  const cue = cues.find((c) => t >= c.s - 0.05 && t <= c.e);
  if (!cue) return null;
  const k = clamp01((t - (cue.s - 0.05)) / 0.12);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 58, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 1380,
          padding: "12px 26px 14px",
          borderRadius: 8,
          background: "rgba(22,24,29,0.84)",
          color: C.paper,
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 38,
          lineHeight: 1.25,
          textAlign: "center",
          opacity: k,
          transform: `translateY(${lerp(k, 6, 0)}px)`,
          boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
        }}
      >
        {cue.kata.map((w, i) => (
          <span key={i} style={{ opacity: t >= w.s - 0.02 ? 1 : 0.62 }}>
            {w.w}
            {i < cue.kata.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Label langkah walkthrough di pojok kiri bawah. */
export function StepChip({ label }: { label: string }) {
  const t = useSec();
  const v = useIn(0.25) * clamp01((3.6 - t) / 0.4);
  if (!label) return null;
  const [no, ...rest] = label.split(" · ");
  return (
    <div style={{ position: "absolute", left: 186, top: 96, opacity: v, transform: `translateX(${lerp(v, -20, 0)}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 18px 10px 12px", background: C.ink, color: C.paper, borderRadius: 6, boxShadow: "0 10px 30px rgba(0,0,0,0.28)", border: `1px solid ${C.edge}` }}>
        <span style={{ fontFamily: MONO, fontSize: 17, background: C.red, color: C.paper, padding: "4px 8px", borderRadius: 4 }}>{no}</span>
        <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 22 }}>{rest.join(" · ")}</span>
      </div>
    </div>
  );
}

/** Pudar masuk di awal adegan. */
export function FadeIn({ frames = 8, children }: { frames?: number; children: ReactNode }) {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, opacity: interpolate(f, [0, frames], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</div>;
}
