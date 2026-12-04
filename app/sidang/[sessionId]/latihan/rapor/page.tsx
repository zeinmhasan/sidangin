"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Check, X } from "lucide-react";
import { Gate, Logo, btn } from "@/components/ui";
import { PENGUJI } from "@/lib/config";
import { useDB } from "@/lib/store";
import { dec } from "@/lib/utils";

export default function RaporMiniPage() {
  return (
    <Gate>
      <Suspense>
        <RaporMini />
      </Suspense>
    </Gate>
  );
}

function RaporMini() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const f = useSearchParams().get("f");
  const sessions = useDB((s) => s.sessions);
  const focus =
    sessions.find((s) => s.id === f) ?? [...sessions].reverse().find((s) => s.type === "focus" && s.id.startsWith(sessionId) && s.focus);
  const r = focus?.focus;

  if (!r)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper">
        <p className="serif text-4xl">Rapor mini belum ada.</p>
        <Link href={`/sidang/${sessionId}/latihan`} className={btn("red", "md")}>
          Mulai latihan fokus
        </Link>
      </div>
    );

  const diff = r.after - r.before;
  const shrinkFrom = r.fillerPerMin > 0 ? Math.min(4, r.fillerBefore / r.fillerPerMin) : 4;
  const width = Math.min(100, (r.fillerPerMin / Math.max(r.fillerBefore, 0.1)) * 100);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="flex h-16 items-center gap-6 border-b border-rule px-5 sm:px-10">
        <Logo />
        <span className="flex-1" />
        <Link href="/beranda" aria-label="Tutup" className="flex text-ink-soft hover:text-ink">
          <X size={22} strokeWidth={1.5} />
        </Link>
      </header>

      <main className="mx-auto box-border max-w-[820px] px-6 pb-16 pt-12">
        <div className="flex flex-wrap justify-between gap-2 border-b-2 border-ink pb-2.5">
          <p className="lbl">RAPOR MINI · LATIHAN FOKUS</p>
          <p className="lbl">5 MENIT · PENGUJI METODOLOGI</p>
        </div>
        <h1 className="mt-6 text-[22px] font-medium">
          <span className="wavy" style={{ textUnderlineOffset: 6 }}>
            {r.topic}
          </span>
        </h1>

        <section className="mt-6 flex flex-wrap items-center gap-6">
          <span className="serif text-[96px] leading-[0.9] text-pencil sm:text-[120px]">{dec(r.before)}</span>
          <svg width="120" height="40" viewBox="0 0 120 40" aria-hidden>
            <path className="arrow-draw" d="M4 20 C40 4 80 36 112 20 M100 10 l12 10 l-12 10" fill="none" stroke={diff >= 0 ? "#2F6B4F" : "#C8321E"} strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span className="serif after-in text-[96px] leading-[0.9] sm:text-[120px]">{dec(r.after)}</span>
          <span className={`mono after-in self-end pb-3.5 text-[15px] ${diff >= 0 ? "text-pass" : "text-red-pen"}`}>
            {diff >= 0 ? "+" : "−"}
            {dec(Math.abs(diff))} dari sidang penuh
          </span>
        </section>

        <section className="mt-10 grid grid-cols-1 gap-8 border-t border-rule pt-6 sm:grid-cols-2">
          <div>
            <p className="lbl">“EEE” PER MENIT</p>
            <div className="mt-3 flex items-center gap-3.5">
              <span className="h-3 flex-1 rounded-[2px] bg-track">
                <span className="shrink-bar block h-full rounded-[2px] bg-ink" style={{ width: `${width}%`, ["--from" as string]: shrinkFrom }} />
              </span>
              <span className="mono text-[28px]">{dec(r.fillerPerMin)}</span>
            </div>
            <p className="mono mt-1.5 text-xs text-ink-soft">tadi {dec(r.fillerBefore)}</p>
          </div>
          <div>
            <p className="lbl">DIPOTONG</p>
            <div className="mt-1 flex items-center gap-3.5">
              <span className="serif text-[56px] leading-none">{r.interruptions}×</span>
              {r.interruptions === 0 && (
                <svg className="check-pop" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2F6B4F" strokeWidth="2" aria-hidden>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M7 12l3 3 7-7" />
                </svg>
              )}
            </div>
            <p className="mono mt-1.5 text-xs text-ink-soft">tadi {r.interruptionsBefore}×</p>
          </div>
        </section>

        {r.bestAnswer && (
          <section className="mt-8 -rotate-[0.4deg] rounded-[4px] border border-rule bg-sheet px-[22px] py-[18px]">
            <p className="lbl">JAWABAN TERBAIKMU</p>
            <p className="serif mt-2 text-[22px] leading-[1.4]">“{highlightPages(r.bestAnswer)}”</p>
          </section>
        )}

        <section className="mt-10">
          <p className="lbl">ANTREAN LATIHAN</p>
          <ol className="mt-3 flex flex-col">
            {r.queue.map((q, i) => (
              <li key={q.title} className={`flex items-center gap-3.5 border-b border-rule py-3.5 ${q.done ? "text-stone" : ""}`}>
                <span className="mono w-5">{i + 1}</span>
                {q.done ? (
                  <>
                    <span className="relative">
                      {q.title}
                      <span className="strike absolute -inset-x-1 top-1/2 h-0.5 bg-red-pen" />
                    </span>
                    <Check className="check-pop text-pass" size={20} strokeWidth={2} aria-hidden />
                  </>
                ) : (
                  <>
                    <span className={`flex-1 ${i === 1 ? "font-medium" : ""}`}>{q.title}</span>
                    <span className="mono text-xs text-ink-soft">
                      {PENGUJI[q.examiner].upper.replace("PENGUJI ", "").replace(" SIDANG", "")} · hlm. {q.page}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/sidang/${sessionId}/latihan`} className={btn("red", "md")}>
            Latih topik berikutnya
          </Link>
          <Link href="/siap" className={btn("outline", "md")}>
            Saya sudah siap
          </Link>
          <Link href="/beranda" className={btn("ghost", "md")}>
            Beranda
          </Link>
        </div>
      </main>
    </div>
  );
}

function highlightPages(text: string) {
  const parts = text.split(/(halaman\s+\S+|hlm\.\s*\S+)/gi);
  return parts.map((p, i) =>
    /^(halaman|hlm)/i.test(p) ? (
      <span key={i} className="stabilo">
        {p}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}
