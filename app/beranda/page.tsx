"use client";

import Link from "next/link";
import { ArrowRight, Mic, Play } from "lucide-react";
import { CountdownRing } from "@/components/Countdown";
import { ExaminerAvatar } from "@/components/ExaminerAvatar";
import { AppHeader, Gate, ThesisIcon, btn } from "@/components/ui";
import { activeWeaknesses, closedSessions, useDB } from "@/lib/store";
import { daysUntil, fmtClock } from "@/lib/utils";

export default function BerandaPage() {
  return (
    <Gate>
      <Beranda />
    </Gate>
  );
}

function Beranda() {
  const { profile, thesis, sessions } = useDB();
  const days = daysUntil(profile.defenseDate);

  if (!thesis) return <Empty />;

  const weak = activeWeaknesses(thesis);
  const closed = closedSessions(sessions);
  const last = closed.at(-1);
  const prev = closed.at(-2);
  const lastFull = [...closed].reverse().find((s) => s.type === "full");
  const paused = [...sessions].reverse().find((s) => s.status === "paused" || (s.status === "live" && (s.state?.step ?? 0) > 0));
  const scores = closed.map((s) => s.report!.total);
  const delta = last && prev ? last.report!.total - prev.report!.total : null;
  const firstT = closed[0]?.tensionBefore;
  const lastT = last?.tensionAfter;
  const next = lastFull?.report?.queue.find((q) => !q.done);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppHeader />
      <main className="mx-auto max-w-[1200px] px-5 pb-16 pt-12 sm:px-10">
        <section className="flex flex-wrap items-center gap-12">
          <div className="max-md:mx-auto">
            <CountdownRing days={days} ticks />
          </div>

          <div className="relative min-w-0 flex-[1_1_520px] overflow-hidden rounded-[6px] bg-ink text-paper">
            <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 20%, #2E3139 0%, #16181D 55%)" }} />
            <div className="relative flex justify-center gap-2 pt-9">
              <ExaminerAvatar who="ketua" width={140} decorative className="opacity-85" />
              <ExaminerAvatar who="metodologi" width={140} decorative idleDelay="-1.2s" />
              <ExaminerAvatar who="substansi" width={140} decorative idleDelay="-2.4s" className="opacity-85" />
            </div>
            <div aria-hidden className="relative h-3.5 border-t-2 border-edge bg-desk" />
            <div className="relative flex flex-wrap items-center justify-between gap-5 px-9 pb-8 pt-7">
              {paused ? (
                <>
                  <div>
                    <p className="mono text-xs tracking-[0.1em] text-ash">SIDANG DIJEDA · SISA {fmtClock(paused.durationMin * 60 - (paused.state?.elapsedSec ?? 0))}</p>
                    <p className="serif mt-1 text-[34px] leading-[1.1]">Penguji masih menunggu.</p>
                  </div>
                  <Link href={`/sidang/${paused.id}`} className={btn("red", "lg")}>
                    <Play size={18} strokeWidth={1.5} aria-hidden />
                    Lanjutkan sidang
                  </Link>
                </>
              ) : (
                <>
                  <p className="serif text-[34px] leading-[1.1]">Panel penguji sudah menunggu.</p>
                  <Link href="/skripsi/unggah" className={btn("red", "lg")}>
                    <Mic size={18} strokeWidth={1.5} aria-hidden />
                    Mulai sidang
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="mt-12 grid grid-cols-1 border-b border-t-2 border-b-rule border-t-ink md:grid-cols-3">
          <Link href={`/skripsi/${thesis.id}/peta-rawan`} className="tile flex items-center gap-5 py-6 text-ink no-underline transition-colors hover:bg-[#ECE6D9] md:pr-8">
            <ThesisIcon />
            <div>
              <p className="serif text-[44px] leading-none text-red-pen">{weak.length}</p>
              <p className="mt-1 text-[15px]">titik rawan di skripsimu</p>
            </div>
          </Link>

          <Link
            href={last ? `/sidang/${last.id}/rapor` : "/skripsi/unggah"}
            className="flex items-center gap-5 border-rule px-0 py-6 text-ink no-underline transition-colors hover:bg-[#ECE6D9] md:border-l md:px-8"
          >
            <Sparkline values={scores} />
            <div>
              <p className="serif text-[44px] leading-none">
                {last ? last.report!.total : "—"}{" "}
                {delta !== null && (
                  <span className={`mono text-[15px] ${delta >= 0 ? "text-pass" : "text-red-pen"}`}>
                    {delta >= 0 ? "+" : "−"}
                    {Math.abs(delta)}
                  </span>
                )}
              </p>
              <p className="mt-1 text-[15px]">{last ? "skor terakhir" : "belum ada sesi"}</p>
            </div>
          </Link>

          <Link href="/riwayat" className="flex items-center gap-5 border-rule py-6 text-ink no-underline transition-colors hover:bg-[#ECE6D9] md:border-l md:px-8">
            {firstT && lastT ? (
              <>
                <div aria-hidden className="flex items-center gap-2.5">
                  <span className="mono flex size-12 items-center justify-center rounded-full bg-red-pen text-lg text-paper">{firstT}</span>
                  <svg width="28" height="12" viewBox="0 0 28 12">
                    <path d="M0 6h24M19 1l5 5-5 5" stroke="#16181D" strokeWidth="1.5" fill="none" />
                  </svg>
                  <span className="mono flex size-9 items-center justify-center rounded-full border-[1.5px] border-ink text-[15px]">{lastT}</span>
                </div>
                <p className="text-[15px]">
                  rasa tegangmu
                  <br />
                  {firstT > lastT ? `turun ${firstT - lastT} poin` : firstT === lastT ? "masih sama" : `naik ${lastT - firstT} poin`}
                </p>
              </>
            ) : (
              <p className="text-[15px] text-ink-soft">Grafik tegang muncul setelah sesi pertama.</p>
            )}
          </Link>
        </section>

        {next && lastFull && (
          <Link href={`/sidang/${lastFull.id}/latihan`} className="mt-6 flex items-center gap-3 text-[15px] text-ink no-underline hover:text-red-pen">
            <span className="size-2 rounded-full bg-red-pen" />
            Latihan 5 menit: <span className="wavy">{next.title.toLowerCase()}</span>
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
          </Link>
        )}
      </main>
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2)
    return (
      <svg width="120" height="64" viewBox="0 0 120 64" aria-hidden>
        <line x1="4" y1="54" x2="116" y2="54" stroke="#D9D2C3" />
        {values.length === 1 && <circle cx="60" cy="32" r="5" fill="#C8321E" />}
      </svg>
    );
  const v = values.slice(-6);
  const min = Math.min(...v) - 4;
  const max = Math.max(...v) + 2;
  const pts = v.map((s, i) => [4 + (i * 112) / (v.length - 1), 58 - ((s - min) / (max - min)) * 50]);
  const last = pts.at(-1)!;
  return (
    <svg width="120" height="64" viewBox="0 0 120 64" aria-hidden>
      <polyline
        className="draw"
        points={pts.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="#16181D"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeDasharray="400"
        strokeDashoffset="0"
        style={{ ["--from" as string]: 400 }}
      />
      <circle cx={last[0]} cy={last[1]} r="5" fill="#C8321E" />
    </svg>
  );
}

function Empty() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppHeader />
      <main className="mx-auto flex max-w-[720px] flex-col px-6 pt-16">
        <div className="fade-in flex min-h-[420px] flex-col items-center justify-center gap-4 rounded-[6px] border-2 border-dashed border-pencil p-6 text-center">
          <svg width="140" height="70" viewBox="0 0 140 70" aria-hidden>
            <g fill="none" stroke="#B8B2A5" strokeWidth="1.5">
              <path d="M20 60 v-26 a10 10 0 0 1 20 0 v26M60 60 v-26 a10 10 0 0 1 20 0 v26M100 60 v-26 a10 10 0 0 1 20 0 v26" />
            </g>
            <rect x="4" y="54" width="132" height="10" rx="2" fill="#D9D2C3" />
          </svg>
          <p className="serif text-[36px] leading-[1.15]">Kursi penguji masih kosong.</p>
          <Link href="/skripsi/unggah" className={btn("red", "md")}>
            Unggah skripsimu untuk mulai
          </Link>
        </div>
      </main>
    </div>
  );
}
