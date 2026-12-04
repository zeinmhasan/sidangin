"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { ISLANDS, PIN_COLOR, ROUTE } from "@/components/ThesisMap";
import { AppHeader, Gate, RISK, btn } from "@/components/ui";
import { PENGUJI } from "@/lib/config";
import { activeWeaknesses, useDB } from "@/lib/store";
import { cx } from "@/lib/utils";

export default function PetaRawanPage() {
  return (
    <Gate needThesis>
      <PetaRawan />
    </Gate>
  );
}

function PetaRawan() {
  const { thesis, dismissWeakness, restoreWeaknesses } = useDB();
  const t = thesis!;
  const W = activeWeaknesses(t);
  const hidden = t.weaknesses.length - W.length;
  const [selId, setSelId] = useState<string | null>(null);
  const [dismissing, setDismissing] = useState(false);
  const [reason, setReason] = useState("");

  const selIdx = W.findIndex((w) => w.id === selId);
  const cur = selIdx >= 0 ? W[selIdx] : null;
  const counts = { high: 0, medium: 0, low: 0 };
  W.forEach((w) => counts[w.risk]++);

  const pick = (id: string | null) => {
    setSelId(id);
    setDismissing(false);
    setReason("");
  };
  const next = () => W.length && pick(W[(selIdx + 1) % W.length].id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "Escape") pick(null);
      if (e.key === "ArrowRight" && W.length) pick(W[(selIdx + 1) % W.length].id);
      if (e.key === "ArrowLeft" && W.length) pick(W[(selIdx - 1 + W.length) % W.length].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  let camera = "none";
  let origin = "50% 50%";
  if (cur) {
    const cx_ = cur.x / 1440;
    const cy_ = cur.y / 820;
    origin = `${cx_ * 100}% ${cy_ * 100}%`;
    camera = `translate(${(0.34 - cx_) * 100}%, ${(0.45 - cy_) * 100}%) scale(1.6)`;
  }

  const doDismiss = () => {
    if (!cur) return;
    const after = W.filter((w) => w.id !== cur.id);
    dismissWeakness(cur.id, reason.trim() || undefined);
    pick(after.length ? after[Math.min(selIdx, after.length - 1)].id : null);
  };

  return (
    <div className="flex h-screen flex-col bg-paper text-ink">
      <AppHeader
        right={
          <Link href="/skripsi/unggah" className={btn("red", "sm")}>
            Mulai sidang
          </Link>
        }
      />

      <div className="relative flex-1 overflow-hidden bg-map">
        <div
          className="relative aspect-[1440/820] w-full"
          style={{
            transformOrigin: origin,
            transform: camera,
            transition: "transform 700ms var(--ease-pen), transform-origin 700ms var(--ease-pen)",
          }}
        >
          <MapArt />
          {W.map((w, i) => {
            const on = w.id === selId;
            const c = PIN_COLOR[w.risk];
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => pick(w.id)}
                aria-label={`Titik ${i + 1}: ${w.title}`}
                aria-pressed={on}
                className="group drop-in absolute h-[52px] w-11 -translate-x-1/2 -translate-y-full border-none bg-transparent p-0"
                style={{ left: `${w.x / 14.4}%`, top: `${w.y / 8.2}%`, animationDelay: `${700 + i * 120}ms` }}
              >
                {w.risk === "high" && !on && (
                  <span className="pulse-pin absolute left-1/2 top-[17px] size-[34px] rounded-full" style={{ background: c }} aria-hidden />
                )}
                <span
                  className="mx-auto flex size-[34px] -rotate-45 items-center justify-center rounded-[50%_50%_50%_0] shadow-[0_0_0_2px_#F3EFE6] transition-transform duration-200 ease-[var(--ease-pen)] group-hover:scale-115"
                  style={{ background: on ? "#16181D" : c, outline: on ? `3px solid ${c}` : "none" }}
                >
                  <span className="mono rotate-45 text-sm font-medium text-paper">{i + 1}</span>
                </span>
                <span
                  className={cx(
                    "absolute left-11 top-0.5 flex flex-col items-start whitespace-nowrap rounded-[4px] border border-l-[3px] px-2.5 pb-[5px] pt-1 text-left transition-transform duration-200 ease-[var(--ease-pen)] group-hover:translate-x-[3px]",
                    on ? "border-ink bg-ink text-paper" : "border-rule bg-sheet text-ink",
                  )}
                  style={{ borderLeftColor: c }}
                >
                  <span className="text-sm font-medium leading-[1.3]">{w.short}</span>
                  <span className={cx("mono text-[11px] leading-[1.3]", on ? "text-ash" : "text-ink-soft")}>
                    {w.category.split(" · ")[0]} · hlm. {w.page}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="absolute left-4 top-4 max-w-[360px] rounded-[6px] border border-rule bg-paper px-5 py-[18px] sm:left-8 sm:top-7">
          <p className="mono text-[11px] tracking-[0.1em] text-ink-soft">PETA SKRIPSIMU · {t.pageCount} HLM</p>
          <p className="serif mt-1.5 text-[22px] leading-[1.2]">{t.shortTitle}</p>
          <div className="mt-3 flex flex-wrap gap-3.5 text-[13px] text-ink-soft">
            {(["high", "medium", "low"] as const).map((r) =>
              counts[r] ? (
                <span key={r} className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ background: PIN_COLOR[r] }} />
                  {counts[r]} {RISK[r].word}
                </span>
              ) : null,
            )}
          </div>
          {hidden > 0 && (
            <button type="button" onClick={restoreWeaknesses} className="mt-2.5 text-[13px] text-ink-soft underline hover:text-red-pen">
              {hidden} disembunyikan · tampilkan lagi
            </button>
          )}
        </div>

        {!cur && W.length > 0 && (
          <div className="bob-up absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-ink py-1.5 pl-5 pr-1.5 text-paper">
            <span className="text-sm max-sm:hidden">Klik pin untuk membuka catatan penguji</span>
            <button type="button" onClick={() => pick(W[0].id)} className="min-h-11 rounded-full bg-red-pen px-4 text-sm font-medium text-paper">
              Mulai dari paling rawan
            </button>
          </div>
        )}

        {W.length === 0 && (
          <div className="absolute bottom-7 left-1/2 -translate-x-1/2 rounded-[6px] border border-rule bg-paper px-6 py-4 text-center">
            <p className="serif text-2xl">Semua titik rawan kamu tandai aman.</p>
          </div>
        )}

        {cur && (
          <aside
            key={cur.id}
            className="slide-in absolute bottom-6 right-6 top-6 flex w-[440px] max-w-[calc(100%-48px)] flex-col gap-3.5 overflow-y-auto rounded-[6px] border border-rule bg-paper px-7 py-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="mono rounded-full px-2.5 py-[3px] text-[11px] tracking-[0.1em] text-paper" style={{ background: PIN_COLOR[cur.risk] }}>
                {RISK[cur.risk].label}
              </span>
              <span className="mono text-[11px] tracking-[0.1em] text-ink-soft">{cur.category}</span>
              <span className="flex-1" />
              <button type="button" onClick={() => pick(null)} aria-label="Tutup" className="flex size-11 items-center justify-center text-ink-soft hover:text-ink">
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <h2 className="text-[22px] font-semibold leading-[1.3]">
              <span className="wavy">{cur.title}</span>
            </h2>
            <p className="text-[15px]">{cur.explanation}</p>
            <div className="relative -rotate-[0.6deg] rounded-[4px] border border-rule bg-sheet px-[22px] pb-3.5 pt-5">
              <p className="serif text-lg leading-[1.6] text-slate">
                <span className="stabilo">{cur.quote}</span>
              </p>
              <p className="mono mt-2.5 text-right text-xs text-ink-soft">hlm. {cur.page}</p>
            </div>
            <div className="flex items-start gap-3 rounded-[6px] bg-ink p-4 text-paper">
              <span className="mono flex size-9 flex-none items-center justify-center rounded-full border border-ink-soft bg-slate text-[13px]">
                {PENGUJI[cur.examiner].ini}
              </span>
              <div>
                <p className="mono text-[11px] tracking-[0.08em] text-ash">{PENGUJI[cur.examiner].upper}</p>
                <p className="serif mt-0.5 text-xl leading-[1.3]">“{cur.question}”</p>
              </div>
            </div>

            {dismissing ? (
              <div className="fade-in mt-auto flex flex-col gap-2.5 rounded-[4px] border border-rule bg-sheet p-4">
                <label className="flex flex-col gap-1.5 text-sm">
                  Kenapa ini bukan masalah? <span className="text-ink-soft">(opsional)</span>
                  <input
                    autoFocus
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && doDismiss()}
                    placeholder="Misal: sudah dijelaskan di hlm. 43"
                    className="min-h-11 rounded-[4px] border border-rule bg-paper px-3 text-[15px]"
                  />
                </label>
                <p className="text-[13px] text-ink-soft">Titik ini tidak akan dipakai untuk pertanyaan penguji.</p>
                <div className="flex gap-2">
                  <button type="button" onClick={doDismiss} className={btn("ink", "sm")}>
                    Sembunyikan
                  </button>
                  <button type="button" onClick={() => setDismissing(false)} className={btn("ghost", "sm")}>
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-auto flex flex-wrap gap-2">
                <Link href={`/skripsi/${t.id}/pdf?hlm=${cur.page}`} className={btn("ink", "sm")}>
                  Buka hlm. {cur.page}
                </Link>
                <button type="button" onClick={() => setDismissing(true)} className={btn("ghost", "sm", "border border-rule")}>
                  Ini bukan masalah
                </button>
                <span className="flex-1" />
                <button type="button" onClick={next} aria-label="Titik berikutnya" className={btn("outline", "sm", "!px-3")}>
                  <ArrowRight size={18} strokeWidth={1.5} />
                </button>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function MapArt() {
  const labels = [
    ["Pendahuluan", "BAB I · 1–10", 195, 440],
    ["Tinjauan Pustaka", "BAB II · 11–30", 480, 700],
    ["Metode", "BAB III · 31–55", 765, 425],
    ["Hasil", "BAB IV · 56–75", 1025, 685],
    ["Kesimpulan", "BAB V · 76–96", 1265, 395],
  ] as const;
  return (
    <svg viewBox="0 0 1440 820" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M80 0H0V80" fill="none" stroke="#DDD5C5" strokeWidth="1" />
        </pattern>
        <pattern id="wave" width="40" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 7 q10 -6 20 0 t20 0" fill="none" stroke="#D6CDBA" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="1440" height="820" fill="url(#grid)" />
      <rect x="0" y="700" width="1440" height="120" fill="url(#wave)" opacity="0.8" />
      <rect x="0" y="0" width="1440" height="60" fill="url(#wave)" opacity="0.6" />

      {ISLANDS.map((isl, i) => {
        const [x, y] = isl.c;
        return (
          <g key={i} className="isl" style={{ animationDelay: `${i * 100}ms` }}>
            <path d={isl.d} fill="#F7F3EA" stroke="#B8B2A5" strokeWidth="1.5" />
            <path d={isl.d} fill="none" stroke="#DDD5C5" transform={`translate(${x} ${y}) scale(.75) translate(${-x} ${-y})`} />
            <path d={isl.d} fill="none" stroke="#DDD5C5" transform={`translate(${x} ${y}) scale(.5) translate(${-x} ${-y})`} />
            {i === 1 && (
              <g fill="#C9D3C4" stroke="#8FA08A" strokeWidth="1">
                <circle cx="400" cy="470" r="9" />
                <circle cx="420" cy="482" r="7" />
                <circle cx="540" cy="470" r="9" />
                <circle cx="555" cy="590" r="8" />
                <circle cx="395" cy="600" r="8" />
                <circle cx="575" cy="575" r="6" />
              </g>
            )}
            {i === 2 && (
              <g fill="#E4DDCF" stroke="#8A8D94" strokeWidth="1.2" strokeLinejoin="round">
                <path d="M680 230 l22 -40 l22 40Z" />
                <path d="M790 205 l28 -50 l28 50Z" />
                <path d="M700 330 l18 -32 l18 32Z" />
                <path d="M845 300 l16 -28 l16 28Z" />
              </g>
            )}
            {i === 3 && (
              <g stroke="#8A8D94" strokeWidth="1.5">
                <path d="M960 590 v-18M975 590 v-30M990 590 v-22M1005 590 v-40" />
              </g>
            )}
            {i === 4 && (
              <>
                <path d="M1265 270 v-48" stroke="#16181D" strokeWidth="1.5" />
                <path d="M1265 222 l26 8 l-26 8Z" fill="#2F6B4F" />
              </>
            )}
          </g>
        );
      })}

      <path className="flow" d={ROUTE} fill="none" stroke="#16181D" strokeWidth="3" strokeLinecap="round" />
      <path className="crack" d="M1265 215 C1020 40 440 40 195 245" fill="none" stroke="#C8321E" strokeWidth="2" />
      <g stroke="#C8321E" strokeWidth="3" strokeLinecap="round">
        <path d="M712 76 l26 26M738 76 l-26 26" />
      </g>

      <g className="compass">
        <circle cx="1350" cy="680" r="46" fill="none" stroke="#B8B2A5" />
        <path d="M1350 628 l10 52 l-10 52 l-10 -52Z" fill="#16181D" />
        <path d="M1298 680 l52 -8 l52 8 l-52 8Z" fill="#B8B2A5" />
      </g>
      <text x="1350" y="620" textAnchor="middle" style={{ font: "500 13px var(--font-mono)" }} fill="#16181D">
        U
      </text>

      {labels.map(([name, bab, x, y]) => (
        <g key={name}>
          <text x={x} y={y} textAnchor="middle" style={{ font: "22px var(--font-serif)" }} fill="#16181D">
            {name}
          </text>
          <text x={x} y={y + 18} textAnchor="middle" style={{ font: "11px var(--font-mono)", letterSpacing: "0.1em" }} fill="#5B5F68">
            {bab}
          </text>
        </g>
      ))}
      <text x="725" y="62" textAnchor="middle" style={{ font: "11px var(--font-mono)", letterSpacing: "0.1em" }} fill="#C8321E">
        JALUR LOGIKA PUTUS
      </text>
    </svg>
  );
}
