"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Gate, Logo, btn } from "@/components/ui";
import { LEVELS, PENGUJI } from "@/lib/config";
import type { Dimensions, Session } from "@/lib/data/types";
import { closedSessions, useDB } from "@/lib/store";
import { cx, dec, fmtDate, fmtShort } from "@/lib/utils";

export default function RaporPage() {
  return (
    <Gate>
      <Loader />
    </Gate>
  );
}

function Loader() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const session = useDB((s) => s.sessions.find((x) => x.id === sessionId));
  // Rapor yang baru saja dibuat: tampilkan "Penguji sedang menulis rapormu" sebentar.
  const fresh = !!session?.report && session.tensionAfter === undefined && session.transcript.length > 0;
  const [writing, setWriting] = useState(fresh);
  useEffect(() => {
    if (!writing) return;
    const t = setTimeout(() => setWriting(false), 2200);
    return () => clearTimeout(t);
  }, [writing]);

  if (!session?.report)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper">
        <p className="serif text-4xl">Rapor belum tersedia.</p>
        <Link href="/beranda" className={btn("ink", "md")}>
          Kembali ke Beranda
        </Link>
      </div>
    );
  if (writing) return <Writing />;
  return <Rapor session={session} />;
}

function Writing() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6">
      <div className="fade-in flex w-full max-w-[460px] flex-col gap-4 rounded-[6px] border border-rule p-7">
        <span className="mono self-start rounded-full border border-pencil px-2.5 py-0.5 text-[11px] tracking-[0.1em] text-ink-soft">MEMUAT · RAPOR</span>
        <div className="flex items-center gap-6">
          <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden>
            <circle cx="60" cy="60" r="50" fill="none" stroke="#D9D2C3" strokeWidth="8" />
            <circle className="dash" cx="60" cy="60" r="50" fill="none" stroke="#16181D" strokeWidth="8" />
          </svg>
          <div className="flex flex-1 flex-col gap-2.5">
            {[90, 70, 80, 55].map((w) => (
              <span key={w} className="shimmer h-3" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
        <p className="serif text-[28px] leading-[1.15]">Penguji sedang menulis rapormu.</p>
        <p className="mono text-xs text-ink-soft">± 20 detik</p>
      </div>
    </div>
  );
}

const DIMS: [keyof Dimensions, string][] = [
  ["isi", "Ketepatan isi"],
  ["kelengkapan", "Kelengkapan"],
  ["argumentasi", "Argumentasi"],
  ["struktur", "Struktur"],
  ["bicara", "Cara bicara"],
];

function Rapor({ session }: { session: Session }) {
  const { sessions, thesis, updateSession } = useDB();
  const r = session.report!;
  const closed = closedSessions(sessions);
  const idx = closed.findIndex((s) => s.id === session.id);
  const prev = idx > 0 ? closed[idx - 1] : undefined;
  const delta = prev ? r.total - prev.report!.total : null;
  const [tension, setTension] = useState(session.tensionAfter ?? Math.max(1, session.tensionBefore - 2));
  const minDim = Math.min(...DIMS.map(([k]) => r.dims[k]));
  const studentTurns = session.transcript.filter((t) => t.speaker === "student");

  useEffect(() => {
    if (session.tensionAfter === undefined) updateSession(session.id, { tensionAfter: tension });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setT = (v: number) => {
    setTension(v);
    updateSession(session.id, { tensionAfter: v });
  };

  const maxF = Math.max(1, ...r.fillerTimeline);
  const topF = [...r.fillerTimeline].sort((a, b) => b - a).slice(0, 3);
  const wpmX = Math.min(214, Math.max(6, (r.wpm - 60) * 1.4));
  const pdf = (p: string) => (thesis ? `/skripsi/${thesis.id}/pdf?hlm=${p}` : "#");

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="flex h-16 items-center gap-6 border-b border-rule px-5 sm:px-10">
        <Logo />
        <span className="flex-1" />
        <Link href="/beranda" aria-label="Tutup rapor" className="flex text-ink-soft hover:text-ink">
          <X size={22} strokeWidth={1.5} />
        </Link>
      </header>

      <article className="mx-auto box-border max-w-[860px] px-6 pb-[72px] pt-10">
        <div className="flex flex-wrap justify-between gap-2 border-b-2 border-ink pb-2.5">
          <p className="lbl">
            {session.type === "focus" ? "RAPOR LATIHAN FOKUS" : "RAPOR SIDANG"} · NO. {String(session.no).padStart(2, "0")}
          </p>
          <p className="lbl uppercase">
            {fmtDate(session.createdAt)} · {LEVELS[session.level].label} · {session.durationMin} MENIT
          </p>
        </div>

        <section className="mt-8 flex flex-wrap items-center gap-10">
          <div className="relative size-60 flex-none max-sm:mx-auto">
            <svg viewBox="0 0 200 200" width="240" height="240" role="img" aria-label={`Skor ${r.total} dari 100`}>
              <circle cx="100" cy="100" r="80" fill="none" stroke="#D9D2C3" strokeWidth="10" />
              <circle
                className="draw"
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#16181D"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="503"
                strokeDashoffset={Math.round(503 * (1 - r.total / 100))}
                transform="rotate(-90 100 100)"
                style={{ ["--from" as string]: 503 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <CountUp to={r.total} className="serif text-[96px] leading-[0.9]" />
              {delta !== null && (
                <span className={cx("mono text-sm", delta >= 0 ? "text-pass" : "text-red-pen")}>
                  {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-[1_1_340px] flex-col gap-3">
            {DIMS.map(([k, label], i) => {
              const low = r.dims[k] === minDim;
              return (
                <div key={k} className="grid grid-cols-[150px_1fr_28px] items-center gap-3">
                  <span className={cx("text-sm", low && "wavy")}>{label}</span>
                  <span className="h-2.5 rounded-[2px] bg-track">
                    <span
                      className="bar-grow block h-full rounded-[2px]"
                      style={{ width: `${(r.dims[k] / 5) * 100}%`, background: low ? "#C8321E" : "#16181D", animationDelay: `${i * 80}ms` }}
                    />
                  </span>
                  <span className={cx("mono text-sm", low && "text-red-pen")}>{r.dims[k]}</span>
                </div>
              );
            })}
            <p className="serif mt-1.5 -rotate-[1.5deg] text-xl italic leading-[1.2] text-red-pen">{r.note}</p>
          </div>
        </section>

        <section className="mt-12 grid grid-cols-1 border-y border-rule sm:grid-cols-3">
          <div className="fade-in py-6 sm:pr-5">
            <svg width="100%" height="60" viewBox="0 0 220 60" preserveAspectRatio="none" aria-hidden>
              {r.fillerTimeline.map((v, i) => {
                const h = Math.max(6, (v / maxF) * 54);
                const w = 220 / r.fillerTimeline.length;
                return <rect key={i} x={i * w} y={60 - h} width={w - 4} height={h} rx="2" fill={topF.includes(v) && v > 0 ? "#C8321E" : "#E4DDCF"} />;
              })}
            </svg>
            <p className="mt-2.5">
              <span className="mono text-[32px] text-red-pen">{dec(r.fillerPerMin)}</span> <span className="text-sm text-ink-soft">“eee”/menit</span>
            </p>
          </div>
          <div className="fade-in border-rule py-6 sm:border-l sm:px-5" style={{ animationDelay: "100ms" }}>
            <svg width="100%" height="60" viewBox="0 0 220 60" aria-hidden>
              <rect x="0" y="26" width="220" height="8" rx="4" fill="#E4DDCF" />
              <rect x="70" y="26" width="70" height="8" fill="#2F6B4F" opacity="0.35" />
              <path d={`M${wpmX} 12 L${wpmX} 48`} stroke="#16181D" strokeWidth="2.5" />
              <circle cx={wpmX} cy="12" r="5" fill="#16181D" />
              <text x="105" y="56" textAnchor="middle" style={{ font: "10px var(--font-mono)" }} fill="#2F6B4F">
                ideal
              </text>
            </svg>
            <p className="mt-2.5">
              <span className="mono text-[32px]">{r.wpm || "—"}</span> <span className="text-sm text-ink-soft">kata/menit</span>
            </p>
          </div>
          <div className="fade-in border-rule py-6 sm:border-l sm:px-5" style={{ animationDelay: "200ms" }}>
            <svg width="100%" height="60" viewBox="0 0 220 60" aria-hidden>
              <g stroke="#B8B2A5" strokeWidth="2">
                <path d="M0 18h90M0 30h120M0 42h70M110 18h80M140 42h70" />
              </g>
              {r.interruptions >= 1 && <path d="M0 30h150" stroke="#C8321E" strokeWidth="3" />}
              {r.interruptions >= 2 && <path d="M70 42h60" stroke="#C8321E" strokeWidth="3" />}
              {r.interruptions >= 3 && <path d="M30 18h70" stroke="#C8321E" strokeWidth="3" />}
            </svg>
            <p className="mt-2.5">
              <span className="mono text-[32px]">{r.interruptions}×</span> <span className="text-sm text-ink-soft">dipotong</span>
            </p>
          </div>
        </section>

        {r.questions.length > 0 && (
          <section className="mt-12">
            <p className="lbl">PER PERTANYAAN</p>
            <div className="mt-2.5 border-t border-rule">
              {r.questions.map((q, i) => (
                <details key={q.id + i} open={i === 0} className="group border-b border-rule py-3.5">
                  <summary className="flex cursor-pointer list-none items-center gap-3.5">
                    <span
                      className={cx(
                        "mono inline-flex h-7 w-11 flex-none items-center justify-center rounded-full text-[13px]",
                        q.score < 3 ? "bg-red-pen text-paper" : q.score >= 4 ? "bg-pass text-paper" : "border border-ink",
                      )}
                    >
                      {dec(q.score)}
                    </span>
                    <span className="flex-1 font-medium">{q.title}</span>
                    {q.interrupted && <span className="mono text-[11px] tracking-[0.08em] text-red-pen">DIPOTONG</span>}
                    <span className="mono text-[11px] text-ink-soft max-sm:hidden">{PENGUJI[q.examiner].upper}</span>
                  </summary>
                  <div className="ml-[58px] mt-3.5 flex flex-col gap-3">
                    {q.answer && (
                      <p className="text-[15px] text-ink-soft">
                        <span className="mono mr-2 text-[11px] tracking-[0.08em]">JAWABANMU</span>“{q.answer.length > 220 ? q.answer.slice(0, 220) + "…" : q.answer}”
                      </p>
                    )}
                    <p className="mono text-[11px] tracking-[0.08em] text-ink-soft">KERANGKA JAWABAN IDEAL</p>
                    <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-[15px]">
                      {q.ideal.map((p) => (
                        <li key={p.teks}>
                          {p.teks}{" "}
                          <Link href={pdf(p.hlm)} className="mono stabilo text-xs text-ink no-underline hover:underline">
                            hlm. {p.hlm}
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {r.strengths.length > 0 && (
          <section className="mt-10 flex flex-wrap gap-2">
            {r.strengths.map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-pass px-3.5 py-1.5 text-sm text-pass">
                <Check size={16} strokeWidth={2} aria-hidden />
                {s}
              </span>
            ))}
          </section>
        )}

        <section className="mt-10">
          <p className="lbl">ANTREAN LATIHAN</p>
          <ol className="mt-2 flex flex-col">
            {r.queue.map((q, i) => (
              <li key={q.title} className="flex items-center gap-3.5 border-b border-rule py-3">
                <span className="mono w-5">{i + 1}</span>
                <span className={cx("flex-1", i === 0 && "font-medium")}>{q.title}</span>
                <span className="mono text-xs text-ink-soft">
                  {PENGUJI[q.examiner].upper.replace("PENGUJI ", "").replace(" SIDANG", "")} · hlm. {q.page}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12 flex flex-wrap items-center gap-8 rounded-[6px] bg-ink px-9 py-8 text-paper">
          <div className="flex-[1_1_300px]">
            <label htmlFor="tegang" className="text-[15px] text-fog">
              Seberapa tegang sekarang?
            </label>
            <div className="mt-2 flex items-center gap-3.5">
              <input id="tegang" type="range" min={1} max={10} value={tension} onChange={(ev) => setT(Number(ev.target.value))} className="min-h-11 flex-1 accent-paper" />
              <span className="serif w-11 text-right text-5xl leading-none">{tension}</span>
            </div>
            <p className="mono text-xs text-ash">tadi: {session.tensionBefore}</p>
          </div>
          <div className="flex flex-[1_1_300px] flex-col gap-2.5">
            <p className="serif text-[30px]">Sudah siap?</p>
            <div className="flex flex-wrap gap-2.5">
              <Link href={`/sidang/${session.id}/latihan`} className={btn("red", "sm")}>
                Belum, latihan fokus 5 menit
              </Link>
              <Link href="/siap" className={btn("outline-light", "sm", "border-paper")}>
                Siap
              </Link>
            </div>
          </div>
        </section>

        {session.transcript.length > 0 && (
          <details className="mt-10 border-t border-rule pt-4">
            <summary className="cursor-pointer list-none font-medium">
              Transkrip lengkap <span className="mono text-xs text-ink-soft">· {studentTurns.length} jawaban</span>
            </summary>
            <ol className="mt-4 flex flex-col gap-3">
              {session.transcript.map((t, i) => (
                <li key={i} className="grid grid-cols-[56px_1fr] gap-3 text-[15px]">
                  <span className="mono pt-0.5 text-xs text-ink-soft">{fmtShort(t.at)}</span>
                  <p className={cx(t.speaker === "student" ? "text-ink" : "serif text-lg")}>
                    <span className="mono mr-2 text-[11px] tracking-[0.08em] text-ink-soft">{t.speaker === "student" ? "KAMU" : PENGUJI[t.speaker].upper}</span>
                    {t.text || <em className="text-ink-soft">(diam)</em>}
                    {t.interrupted && <span className="mono ml-2 rounded-[2px] bg-red-pen px-1.5 py-px text-[10px] tracking-[0.1em] text-paper">DIPOTONG</span>}
                  </p>
                </li>
              ))}
            </ol>
          </details>
        )}
        <p className="mt-4 text-xs text-ink-soft">Penilaian AI untuk latihan, bukan prediksi nilai sidang asli.</p>
      </article>
    </div>
  );
}

/** Angka skor naik saat rapor dibuka. */
function CountUp({ to, className }: { to: number; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(to);
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / 1200);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span className={className}>{n}</span>;
}
