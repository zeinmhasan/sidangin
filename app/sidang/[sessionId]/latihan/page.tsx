"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Mic, MicOff, Pause, Play } from "lucide-react";
import { ExaminerAvatar } from "@/components/ExaminerAvatar";
import { Bars } from "@/components/ruang-sidang/Stage";
import { Gate, Logo, Pill, btn } from "@/components/ui";
import { FOCUS_SEC } from "@/lib/config";
import type { FocusResult, Session } from "@/lib/data/types";
import { useDB } from "@/lib/store";
import { FOKUS } from "@/lib/sidang/naskah";
import { scoreSession } from "@/lib/sidang/penilai";
import { useSidang } from "@/lib/sidang/useSidang";
import { cx, fmtClock } from "@/lib/utils";

export default function LatihanPage() {
  return (
    <Gate needThesis>
      <Loader />
    </Gate>
  );
}

function Loader() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const parent = useDB((s) => s.sessions.find((x) => x.id === sessionId));
  const [focus] = useState<Session | null>(() =>
    parent
      ? {
          id: `${parent.id}-f${Date.now().toString(36)}`,
          no: 0,
          thesisId: parent.thesisId,
          type: "focus",
          level: parent.level,
          mode: parent.mode,
          durationMin: 5,
          status: "live",
          createdAt: new Date().toISOString(),
          tensionBefore: parent.tensionAfter ?? parent.tensionBefore,
          transcript: [],
        }
      : null,
  );
  if (!parent || !focus) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink text-paper">
        <p className="serif text-4xl">Sesi ini tidak ditemukan.</p>
        <Link href="/beranda" className={btn("paper", "md")}>
          Kembali ke Beranda
        </Link>
      </div>
    );
  }
  return <Focus parent={parent} focus={focus} />;
}

function Focus({ parent, focus }: { parent: Session; focus: Session }) {
  const router = useRouter();
  const addSession = useDB((s) => s.addSession);
  const topic = parent.report?.queue[0]?.title ?? "Dasar ukuran sampel";

  const e = useSidang(focus, (records, transcript) => {
    const report = scoreSession(records, FOKUS);
    const pr = parent.report;
    const before = pr?.questions.find((q) => q.id === "q-sampel")?.score ?? 2.4;
    const after = report.questions.length ? Math.max(...report.questions.map((q) => q.score)) : before;
    const best =
      records
        .filter((r) => !r.interrupted && r.text)
        .sort((a, b) => a.fillers - b.fillers || b.text.length - a.text.length)[0]?.text ?? "";
    const result: FocusResult = {
      before,
      after,
      fillerPerMin: report.fillerPerMin,
      fillerBefore: pr?.fillerPerMin ?? 9.2,
      interruptions: report.interruptions,
      interruptionsBefore: pr?.questions.filter((q) => q.interrupted && q.id === "q-sampel").length ?? 1,
      bestAnswer: best,
      topic,
      queue: (pr?.queue ?? report.queue).map((q, i) => ({ ...q, done: i === 0 && after > before })),
      finishedAt: new Date().toISOString(),
    };
    const total = Math.min(100, Math.round((pr?.total ?? 60) + (after - before) * 4));
    addSession({ ...focus, status: "closed", report: { ...report, total }, transcript, focus: result, tensionAfter: undefined });
    router.replace(`/sidang/${parent.id}/latihan/rapor?f=${focus.id}`);
  });

  const listening = e.phase === "listening";
  const progress = Math.min(1, e.elapsed / FOCUS_SEC);
  const qIndex = e.turn.now;

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") e.actions.pause();
      if (ev.key === " ") {
        ev.preventDefault();
        e.actions.finishAnswer();
      }
      if (ev.key.toLowerCase() === "p") e.actions.forceInterrupt();
      if (ev.key.toLowerCase() === "n") e.actions.skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [e]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink text-paper">
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 38%, #2E3139 0%, #22252C 20%, #16181D 45%)" }} />
      {e.cut && <div key={e.flash} aria-hidden className="cut-flash pointer-events-none absolute inset-0" />}
      <header className="relative flex flex-wrap items-center gap-3.5 px-6 py-5 sm:px-10">
        <Logo size={24} href={null} dark />
        <Pill tone="dark">LATIHAN FOKUS · 5 MENIT</Pill>
        <span className="flex-1" />
        <span className="flex gap-1.5" aria-label={`Pertanyaan ${qIndex} dari ${FOKUS.length}`}>
          {FOKUS.map((_, i) => (
            <span key={i} className={cx("h-1 w-7 rounded-[2px]", i < qIndex ? "bg-paper" : "bg-edge")} />
          ))}
        </span>
      </header>

      <main className="relative flex flex-1 flex-col items-center justify-center px-6 pb-6 text-center">
        <div className="relative size-[340px] sm:size-[400px]">
          <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden>
            <circle cx="200" cy="200" r="180" fill="none" stroke="#2A2D35" strokeWidth="4" />
            <circle
              cx="200"
              cy="200"
              r="180"
              fill="none"
              stroke={FOCUS_SEC - e.elapsed <= 60 ? "#F07A66" : "#F3EFE6"}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="1131"
              strokeDashoffset={1131 * progress}
              transform="rotate(-90 200 200)"
              style={{ transition: "stroke-dashoffset 250ms linear" }}
            />
          </svg>
          {e.talking && <span aria-hidden className="ring absolute left-1/2 top-1/2 -ml-[32.5%] -mt-[37.5%] size-[65%] rounded-full border-2 border-paper" />}
          <div className="absolute left-1/2 top-[12%] -translate-x-1/2">
            <ExaminerAvatar who="metodologi" speaking={e.talking} lean={e.lean} expression={parent.level} width={270} idle={false} />
          </div>
          <span className="mono absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-ink px-3 text-[26px]">{fmtClock(FOCUS_SEC - e.elapsed)}</span>
        </div>
        <p className="mono mt-7 text-xs tracking-[0.1em] text-ash">
          FOKUS · <span className="text-red-soft" style={{ textDecoration: "underline wavy #C8321E", textUnderlineOffset: 4 }}>{topic.toUpperCase()}</span>
        </p>
        <p key={e.caption} className="serif fade-in mt-3 min-h-[96px] max-w-[760px] text-[32px] leading-[1.2] sm:text-[40px]">
          {e.phase === "intro" ? "Penguji Metodologi bersiap…" : e.phase === "thinking" ? "…" : `“${e.caption}”`}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <Bars values={e.bars.slice(0, 24)} live={listening} cut={!!e.cut} />
          {e.student.fillers > 0 && <span className="mono pop rounded-full bg-red-pen px-2.5 py-0.5 text-[13px]">eee ×{e.student.fillers}</span>}
        </div>
        <div className="relative min-h-12 w-full max-w-[680px]">
          {e.student.text && <p className={cx("text-[17px]", e.student.dim ? "text-ash-dim" : "text-fog")}>{e.student.text}</p>}
          {e.cut && (
            <div className="absolute -left-6 -right-6 top-3 flex items-center">
              <span className="slash h-[3px] flex-1 bg-red-pen" />
              <span className="mono pop ml-2 rounded-[2px] bg-red-pen px-2.5 py-[3px] text-xs tracking-[0.1em]">{e.cut}</span>
            </div>
          )}
        </div>
      </main>

      <footer className="relative flex items-center justify-center gap-6 px-10 pb-9 pt-2">
        <div className="relative size-[84px]">
          {listening && <span aria-hidden className="ring absolute inset-0 rounded-full border-2 border-paper" />}
          <button
            type="button"
            onClick={e.actions.finishAnswer}
            disabled={!listening}
            aria-label={listening ? "Selesai menjawab (Spasi)" : "Mikrofon menunggu giliranmu"}
            className={cx("absolute inset-0 flex items-center justify-center rounded-full", listening ? "bg-paper text-ink" : "bg-slate text-ash")}
          >
            {listening ? <Mic size={30} strokeWidth={1.5} /> : <MicOff size={28} strokeWidth={1.5} />}
          </button>
        </div>
        <button type="button" onClick={e.actions.pause} aria-label="Jeda" className="absolute right-10 flex size-12 items-center justify-center rounded-full border border-edge hover:border-ash">
          <Pause size={18} strokeWidth={1.5} />
        </button>
      </footer>

      {(e.phase === "paused" || e.phase === "resuming") && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink/80">
          {e.phase === "paused" ? (
            <div className="fade-in flex flex-col items-center gap-4 rounded-[6px] bg-paper px-10 py-8 text-ink">
              <p className="serif text-4xl">Latihan dijeda.</p>
              <div className="flex gap-2.5">
                <button type="button" onClick={e.actions.resume} className={btn("red", "md")} autoFocus>
                  <Play size={18} fill="currentColor" aria-hidden />
                  Lanjutkan
                </button>
                <Link href={`/sidang/${parent.id}/rapor`} className={btn("outline", "md")}>
                  Kembali ke rapor
                </Link>
              </div>
            </div>
          ) : (
            <p className="serif text-6xl">Bersiap…</p>
          )}
        </div>
      )}
      {e.phase === "blocked" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/70">
          <button type="button" onClick={e.actions.unblock} className={btn("red", "lg")}>
            <Play size={18} strokeWidth={1.5} aria-hidden />
            Nyalakan suara penguji
          </button>
        </div>
      )}
      {e.phase === "ending" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/80">
          <p className="serif text-3xl">Menyusun rapor mini…</p>
        </div>
      )}
    </div>
  );
}
