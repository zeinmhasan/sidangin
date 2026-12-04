"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Keyboard, Mic } from "lucide-react";
import { ExaminerAvatar } from "@/components/ExaminerAvatar";
import { CancelLink, Gate, Logo, btn } from "@/components/ui";
import { LEVELS, type Level } from "@/lib/config";
import { activeWeaknesses, useDB } from "@/lib/store";
import { micPermission, requestMic } from "@/lib/sidang/mic";
import { warmUp } from "@/lib/sidang/audio";
import { cx } from "@/lib/utils";

const ORDER: Level[] = ["friendly", "standard", "killer"];
const TONE: Record<Level, string> = { friendly: "#8FC4A8", standard: "#C9C5BC", killer: "#F07A66" };

export default function AturSidangPage() {
  return (
    <Gate needThesis>
      <AturSidang />
    </Gate>
  );
}

function pie(m: number) {
  if (m >= 30) return "M10 2 A8 8 0 1 1 9.99 2 Z";
  const a = (m / 30) * 2 * Math.PI - Math.PI / 2;
  const x = 10 + 8 * Math.cos(a);
  const y = 10 + 8 * Math.sin(a);
  return `M10 10 L10 2 A8 8 0 ${m > 15 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`;
}

function AturSidang() {
  const router = useRouter();
  const { thesis, createSession } = useDB();
  const [level, setLevel] = useState<Level>("killer");
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [dur, setDur] = useState(20);
  const [tension, setTension] = useState(8);
  const [mic, setMic] = useState<"unknown" | "granted" | "denied">("unknown");
  const [bankReady, setBankReady] = useState(false);
  const cur = LEVELS[level];
  const nQuestions = activeWeaknesses(thesis).length * 5 - 1;

  useEffect(() => {
    warmUp();
    micPermission().then((p) => {
      if (p === "granted") requestMic().then((ok) => setMic(ok ? "granted" : "denied"));
      if (p === "denied") setMic("denied");
    });
  }, []);

  // Simulasi penyusunan bank pertanyaan dari Peta Rawan.
  useEffect(() => {
    setBankReady(false);
    const t = setTimeout(() => setBankReady(true), 1400);
    return () => clearTimeout(t);
  }, [level, dur]);

  const askMic = async () => setMic((await requestMic()) ? "granted" : "denied");
  const canEnter = bankReady && (mode === "text" || mic === "granted");

  const enter = () => {
    if (!canEnter) return;
    const id = createSession({ level, mode, durationMin: dur, tensionBefore: tension });
    router.push(`/sidang/${id}`);
  };

  const sel = (on: boolean) => (on ? "bg-ink text-paper" : "bg-transparent text-ink");
  const opt = "flex min-h-[52px] items-center justify-center gap-2.5 rounded-[4px] border text-[15px] font-medium transition-colors duration-200";

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="flex h-16 items-center gap-8 border-b border-rule px-5 sm:px-10">
        <Logo />
        <span className="flex-1" />
        <CancelLink />
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-wrap gap-14 px-5 pb-16 pt-10 sm:px-10">
        <section className="relative flex flex-[0_1_380px] flex-col items-center self-start overflow-hidden rounded-[6px] bg-ink p-7 text-center text-paper max-md:flex-[1_1_100%]">
          <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 40%, #2E3139 0%, #16181D 60%)" }} />
          <p className="mono relative text-[11px] tracking-[0.12em] transition-colors" style={{ color: TONE[level] }}>
            TINGKAT {cur.upper}
          </p>
          <ExaminerAvatar who="metodologi" expression={level} width={230} idle={false} className="relative mt-2" />
          <div className="relative -mx-7 h-3.5 w-[calc(100%+56px)] border-t-2 border-edge bg-desk" />
          <p key={level} className="serif fade-in relative mt-5 text-[26px] leading-[1.25]">
            “{cur.say}”
          </p>
          <div className="relative mt-[22px] flex w-full flex-col gap-2.5 text-left text-[13px]">
            <Meter label="Dipotong setelah" value={`${cur.cutSec} dtk`} width={100 - (cur.cutSec - 30) / 1.5} color="#F3EFE6" />
            <Meter label="Pertanyaan lanjutan" value={`maks ${cur.chase}`} width={(cur.chase / 3) * 100} color="#C8321E" />
            <Meter
              label="Menyela karena “eee”"
              value={cur.fillerMax ? `${cur.fillerMax}× / 30 dtk` : "tidak"}
              width={cur.fillerMax ? 100 - (cur.fillerMax - 3) * 20 : 4}
              color="#F07A66"
            />
          </div>
        </section>

        <section className="flex min-w-0 flex-[1_1_520px] flex-col gap-8">
          <h1 className="serif text-[56px] leading-none">Atur sidangmu.</h1>

          <div>
            <p className="lbl mb-2.5">TINGKAT PENGUJI</p>
            <div className="grid grid-cols-3 gap-2">
              {ORDER.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={level === l}
                  onClick={() => setLevel(l)}
                  className={cx(opt, level === l ? (l === "killer" ? "border-red-pen bg-red-pen text-paper" : "border-ink bg-ink text-paper") : "border-ink text-ink")}
                >
                  {LEVELS[l].label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <p className="lbl mb-2.5">MODE JAWAB</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" aria-pressed={mode === "voice"} onClick={() => setMode("voice")} className={cx(opt, "border-ink", sel(mode === "voice"))}>
                  <Mic size={18} strokeWidth={1.5} aria-hidden />
                  Suara
                </button>
                <button type="button" aria-pressed={mode === "text"} onClick={() => setMode("text")} className={cx(opt, "border-ink", sel(mode === "text"))}>
                  <Keyboard size={18} strokeWidth={1.5} aria-hidden />
                  Teks
                </button>
              </div>
            </div>
            <div>
              <p className="lbl mb-2.5">DURASI</p>
              <div className="grid grid-cols-3 gap-2">
                {[10, 20, 30].map((m) => (
                  <button key={m} type="button" aria-pressed={dur === m} onClick={() => setDur(m)} className={cx(opt, "border-ink", sel(dur === m))}>
                    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden>
                      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <path d={pie(m)} fill="currentColor" />
                    </svg>
                    {m} mnt
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="tension" className="lbl mb-2.5 block">
              SEBERAPA TEGANG KAMU SEKARANG?
            </label>
            <div className="flex items-center gap-4">
              <input id="tension" type="range" min={1} max={10} value={tension} onChange={(e) => setTension(Number(e.target.value))} className="min-h-11 flex-1 accent-red-pen" />
              <span className={cx("serif w-14 text-right text-[56px] leading-none", tension >= 7 ? "text-red-pen" : "text-ink")}>{tension}</span>
            </div>
          </div>

          <details className="border-y border-rule py-4">
            <summary className="flex cursor-pointer list-none items-center gap-2.5 font-medium">
              Kenali pengujimu
              <span className="mono rounded-full border border-pencil px-2 py-px text-[11px] tracking-[0.08em] text-ink-soft">OPSIONAL</span>
            </summary>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                ["Ketua", ""],
                ["Metodologi", "Statistik. Selalu tanya rumus sampel."],
                ["Substansi", ""],
              ].map(([n, v]) => (
                <label key={n} className="flex flex-col gap-1.5 text-[13px]">
                  <span className="serif text-xl">{n}</span>
                  <textarea
                    defaultValue={v}
                    placeholder={n === "Ketua" ? "Bidang & kebiasaan, misal: suka tanya kontribusi" : "Bidang & kebiasaan"}
                    className="min-h-16 w-full resize-y rounded-[4px] border border-rule bg-sheet px-3 py-2.5 text-[15px]"
                  />
                </label>
              ))}
            </div>
          </details>

          <div className="flex flex-wrap items-center gap-5">
            {mode === "voice" &&
              (mic === "granted" ? (
                <Ok>Mikrofon aktif</Ok>
              ) : (
                <button type="button" onClick={askMic} className={btn("outline", "sm")}>
                  <Mic size={18} strokeWidth={1.5} aria-hidden />
                  {mic === "denied" ? "Izin mikrofon ditolak · coba lagi" : "Izinkan mikrofon"}
                </button>
              ))}
            {bankReady ? (
              <Ok>{nQuestions} pertanyaan siap</Ok>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm text-ink-soft">
                <svg className="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                  <path d="M12 3a9 9 0 1 1-9 9" />
                </svg>
                Menyusun bank pertanyaan…
              </span>
            )}
            <span className="flex-1" />
            <button type="button" onClick={enter} disabled={!canEnter} className={btn("red", "lg")}>
              Masuk ruang sidang
              <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
          {mode === "voice" && mic === "denied" && (
            <p className="-mt-4 text-[13px] text-ink-soft">Tanpa mikrofon, pilih mode Teks. Atau izinkan mikrofon dari ikon gembok di bilah alamat.</p>
          )}
        </section>
      </main>
    </div>
  );
}

function Ok({ children }: { children: React.ReactNode }) {
  return (
    <span className="fade-in inline-flex items-center gap-2 text-sm text-pass">
      <Check size={18} strokeWidth={2} aria-hidden />
      {children}
    </span>
  );
}

function Meter({ label, value, width, color }: { label: string; value: string; width: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-ash">
        <span>{label}</span>
        <span className="mono text-paper">{value}</span>
      </div>
      <span className="mt-1 block h-1.5 rounded-[3px] bg-slate">
        <span className="block h-full rounded-[3px] transition-[width] duration-250 ease-[var(--ease-pen)]" style={{ width: `${width}%`, background: color }} />
      </span>
    </div>
  );
}
