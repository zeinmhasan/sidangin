import type { ReactElement } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import durasiAudio from "./data/audio-durasi.json";
import narasi from "./data/narasi.json";
import rekaman from "./data/rekaman.json";
import { Ai, Clip, Dampak, Gambar, Hook, Kelayakan, Tim, Tutup, hookTimes } from "./scenes";
import { FPS, build, captions, type Narasi, type Rekaman, type Scene } from "./timeline";
import { C, Captions, FadeIn } from "./ui";

const N = narasi as unknown as Narasi;
export const TL = build(N, rekaman as unknown as Rekaman, durasiAudio as Record<string, number>);
const CUES = captions(N, TL.scenes);
const fr = (s: number) => Math.round(s * FPS);

const VIEW: Record<Scene["kind"], (p: { sc: Scene; N: Narasi }) => ReactElement> = {
  hook: Hook,
  tim: Tim,
  clip: Clip,
  ai: Ai,
  gambar: Gambar,
  kelayakan: Kelayakan,
  dampak: Dampak,
  tutup: Tutup,
};

/** 0 = sedang ada suara bicara, 1 = tidak ada (dengan transisi halus 0,35 dtk). */
function clear(sec: number) {
  let d = Infinity;
  for (const [a, b] of TL.bicara) {
    if (sec >= a - 0.08 && sec <= b + 0.1) return 0;
    d = Math.min(d, Math.abs(sec - (a - 0.08)), Math.abs(sec - (b + 0.1)));
  }
  return Math.min(1, d / 0.35);
}

export function Video() {
  const hook = TL.scenes.find((s) => s.id === "hook")!;
  const tim = TL.scenes.find((s) => s.id === "tim")!;
  const black = hook.start + hookTimes(hook, N).black;
  const end = TL.total;
  const lagu = tim.start;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {TL.scenes.map((sc) => {
        const V = VIEW[sc.kind];
        return (
          <Sequence key={sc.id} from={fr(sc.start)} durationInFrames={fr(sc.start + sc.dur) - fr(sc.start)} name={sc.id}>
            <FadeIn frames={sc.kind === "tim" || sc.kind === "hook" ? 1 : 7}>
              <V sc={sc} N={N} />
            </FadeIn>
          </Sequence>
        );
      })}

      {/* Narasi */}
      {TL.scenes.flatMap((sc) =>
        sc.vo.map((v) => (
          <Sequence key={`vo-${v.id}`} from={fr(sc.start + v.at)} name={`vo ${v.id}`}>
            <Audio src={staticFile(`narasi/${v.id}.mp3`)} volume={1} />
          </Sequence>
        )),
      )}

      {/* Musik pembuka: perkusi tegang, berhenti mendadak di "dipotong." */}
      <Sequence from={0} durationInFrames={fr(black)} name="musik pembuka">
        <Audio
          src={staticFile("musik/pembuka.mp3")}
          volume={(f) => {
            const s = f / FPS;
            const fadeIn = Math.min(1, s / 0.6);
            return fadeIn * (0.16 + 0.34 * clear(s));
          }}
        />
      </Sequence>

      {/* Musik utama: masuk saat perkenalan tim */}
      <Sequence from={fr(lagu)} durationInFrames={fr(end) - fr(lagu)} name="musik utama">
        <Audio
          src={staticFile("musik/utama.mp3")}
          volume={(f) => {
            const s = lagu + f / FPS;
            const fadeIn = Math.min(1, (s - lagu) / 0.25);
            const fadeOut = Math.min(1, (end - s) / 3);
            const base = s < tim.start + tim.dur ? 0.62 : 0.4;
            return fadeIn * fadeOut * (0.1 + (base - 0.1) * clear(s));
          }}
        />
      </Sequence>

      <Captions cues={CUES} />
    </AbsoluteFill>
  );
}
