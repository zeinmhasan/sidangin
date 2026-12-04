"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Map, Minus, Plus } from "lucide-react";
import { PIN_COLOR } from "@/components/ThesisMap";
import { Gate, RISK } from "@/components/ui";
import { getPage } from "@/lib/data/pages";
import { activeWeaknesses, useDB } from "@/lib/store";

export default function PdfPage() {
  return (
    <Gate needThesis>
      <Suspense>
        <Viewer />
      </Suspense>
    </Gate>
  );
}

const ic = "flex size-10 items-center justify-center rounded-[4px] border border-rule text-ink hover:bg-ink/5";

function Viewer() {
  const params = useSearchParams();
  const router = useRouter();
  const { thesis } = useDB();
  const t = thesis!;
  const total = t.pageCount;
  const [page, setPage] = useState(() => Math.min(total, Math.max(1, Number(params.get("hlm")) || 1)));
  const [zoom, setZoom] = useState(100);

  const W = activeWeaknesses(t);
  const weakAt = (n: number) => W.find((w) => w.page === String(n));
  const cur = getPage(page);
  const w = weakAt(page);

  const go = (n: number) => {
    const p = Math.min(total, Math.max(1, n));
    setPage(p);
    router.replace(`/skripsi/${t.id}/pdf?hlm=${p}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(page + 1);
      if (e.key === "ArrowLeft") go(page - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const from = Math.max(1, Math.min(page - 3, total - 6));
  const thumbs = Array.from({ length: Math.min(7, total) }, (_, i) => from + i);
  const nearest = W.map((x) => Number(x.page))
    .filter((n) => !isNaN(n))
    .sort((a, b) => Math.abs(a - page) - Math.abs(b - page))
    .slice(0, 2)
    .sort((a, b) => a - b);

  return (
    <div className="flex h-screen flex-col bg-slate text-ink">
      <header className="flex h-16 flex-none items-center gap-3 border-b border-rule bg-paper px-6">
        <Link href={`/skripsi/${t.id}/peta-rawan`} className={ic} aria-label="Kembali ke peta">
          <ArrowLeft size={18} strokeWidth={1.5} />
        </Link>
        <span className="truncate font-medium">{t.fileName}</span>
        <span className="flex-1" />
        <button type="button" onClick={() => go(page - 1)} className={ic} aria-label="Halaman sebelumnya">
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>
        <span className="mono min-w-24 text-center text-sm">
          hlm. {page} / {total}
        </span>
        <button type="button" onClick={() => go(page + 1)} className={ic} aria-label="Halaman berikutnya">
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
        <span className="mx-1.5 h-6 w-px bg-rule max-sm:hidden" />
        <button type="button" onClick={() => setZoom((z) => Math.max(70, z - 10))} className={`${ic} max-sm:hidden`} aria-label="Perkecil">
          <Minus size={18} strokeWidth={1.5} />
        </button>
        <span className="mono text-[13px] text-ink-soft max-sm:hidden">{zoom}%</span>
        <button type="button" onClick={() => setZoom((z) => Math.min(150, z + 10))} className={`${ic} max-sm:hidden`} aria-label="Perbesar">
          <Plus size={18} strokeWidth={1.5} />
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav aria-label="Halaman" className="flex w-[120px] flex-none flex-col items-center gap-3.5 overflow-y-auto bg-night py-5 max-md:hidden">
          {thumbs.map((n) => {
            const tw = weakAt(n);
            const color = tw ? PIN_COLOR[tw.risk] : undefined;
            return (
              <button key={n} type="button" onClick={() => go(n)} aria-label={`Halaman ${n}`} className="flex flex-col items-center gap-1">
                <span
                  className="relative flex h-[86px] w-16 flex-col gap-1 rounded-[2px] bg-sheet px-2 py-2.5"
                  style={{ outline: n === page ? "2px solid #F3EFE6" : "none", outlineOffset: 3 }}
                >
                  <span className="h-[3px] bg-rule" />
                  <span className="h-[3px] bg-rule" />
                  <span className="h-[3px]" style={{ background: color ?? "#D9D2C3" }} />
                  <span className="h-[3px] bg-rule" />
                  <span className="h-[3px] w-[70%] bg-rule" />
                  {color && <span className="absolute -right-1.5 -top-1.5 size-3.5 rounded-full border-2 border-night" style={{ background: color }} />}
                </span>
                <span className={`mono text-[11px] ${n === page ? "text-paper" : "text-ash"}`}>{n}</span>
              </button>
            );
          })}
        </nav>

        <main className="relative flex flex-1 justify-center overflow-auto px-6 pb-16 pt-10">
          <article
            key={page}
            className="sheet-in relative h-fit w-full max-w-[680px] rounded-[2px] bg-sheet px-10 pb-12 pt-[72px] text-[19px] leading-[1.85] text-slate md:px-20"
            style={{ fontFamily: "var(--font-serif)", zoom: zoom / 100 }}
          >
            {cur.heading && <p className="text-center font-semibold tracking-[0.04em]">{cur.heading}</p>}
            <p className="mt-6 text-justify indent-9">{cur.before}</p>
            <p className="mt-3.5 text-justify indent-9">
              <span className={w ? "hl-sweep" : undefined}>{cur.quote}</span> {cur.after}
            </p>
            <p className="mt-3.5 text-justify indent-9">{cur.tail}</p>
            <p className="mt-3.5 text-justify indent-9">{cur.tail2}</p>
            <p className="mono mt-12 text-center text-[13px] text-ink-soft">{page}</p>
            {w && cur.margin && (
              <span className="note-in absolute -right-[138px] top-[210px] hidden w-[140px] -rotate-[4deg] text-[22px] italic leading-[1.2] text-red-pen xl:block">
                {cur.margin}
                <svg width="60" height="20" viewBox="0 0 60 20" className="mt-1 block" aria-hidden>
                  <path d="M58 4 C40 16 20 16 2 10 M2 10 l8 -6 M2 10 l9 4" fill="none" stroke="#C8321E" strokeWidth="1.6" />
                </svg>
              </span>
            )}
          </article>
        </main>

        <aside className="flex w-[320px] flex-none flex-col gap-3.5 border-l border-rule bg-paper px-6 py-7 max-lg:hidden">
          {w ? (
            <>
              <span className="mono self-start rounded-full px-2.5 py-[3px] text-[11px] tracking-[0.1em] text-paper" style={{ background: PIN_COLOR[w.risk] }}>
                {RISK[w.risk].label}
              </span>
              <p className="text-lg font-semibold leading-[1.35]">{w.title}</p>
              <p className="serif text-xl italic leading-[1.3]">“{w.question}”</p>
            </>
          ) : (
            <>
              <p className="serif text-2xl leading-[1.2]">Halaman ini aman.</p>
              {nearest.length > 0 && (
                <p className="text-sm text-ink-soft">
                  Titik rawan terdekat ada di{" "}
                  {nearest.map((n, i) => (
                    <span key={n}>
                      {i > 0 && " dan "}
                      <button type="button" onClick={() => go(n)} className="underline hover:text-red-pen">
                        hlm. {n}
                      </button>
                    </span>
                  ))}
                  .
                </p>
              )}
            </>
          )}
          <Link href={`/skripsi/${t.id}/peta-rawan`} className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink hover:text-red-pen">
            <Map size={18} strokeWidth={1.5} aria-hidden />
            Kembali ke peta
          </Link>
        </aside>
      </div>
    </div>
  );
}
