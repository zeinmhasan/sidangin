"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { MiniMap, PIN_COLOR } from "@/components/ThesisMap";
import { CancelLink, Gate, Logo, btn } from "@/components/ui";
import { seedWeaknesses } from "@/lib/data/seed";
import { activeWeaknesses, closedSessions, useDB } from "@/lib/store";
import { cx, fmtDate } from "@/lib/utils";

const MAX_MB = 25;
const MAX_PAGES = 300;
const STAGES = ["Membaca teks per halaman", "Mencocokkan nomor halaman", "Memotong per bab", "Mencari celah antar bab", "Memverifikasi setiap kutipan"];

type Picked = { name: string; sizeLabel: string; pages: number };
type Problem = { kind: "scan" | "encrypted" | "type" | "size" | "pages"; text: string };

export default function UnggahPage() {
  return (
    <Gate>
      <Unggah />
    </Gate>
  );
}

function Unggah() {
  const { thesis } = useDB();
  const [view, setView] = useState<"pilih" | "unggah" | "proses">(thesis ? "pilih" : "unggah");
  const [file, setFile] = useState<Picked | null>(null);

  const start = (f: Picked) => {
    setFile(f);
    setView("proses");
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="flex h-16 items-center gap-6 border-b border-rule px-5 sm:px-10">
        <Logo />
        <span className="flex-1" />
        <CancelLink />
      </header>
      {view === "pilih" && <Pilih onNew={() => setView("unggah")} />}
      {view === "unggah" && <Drop onPicked={start} />}
      {view === "proses" && file && <Proses file={file} />}
    </div>
  );
}

/* ---------- Pakai yang lama / unggah baru ---------- */

function Pilih({ onNew }: { onNew: () => void }) {
  const router = useRouter();
  const { thesis, sessions } = useDB();
  const [pick, setPick] = useState<"old" | "new">("old");
  const o = pick === "old";
  const weak = activeWeaknesses(thesis);
  const n = closedSessions(sessions).length;

  return (
    <main className="mx-auto w-full max-w-[1040px] px-6 pb-16 pt-14">
      <h1 className="serif text-[44px] leading-none md:text-[56px]">Sidang pakai skripsi yang mana?</h1>
      <div role="radiogroup" aria-label="Pilihan skripsi" className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2">
        <button
          type="button"
          role="radio"
          aria-checked={o}
          onClick={() => setPick("old")}
          onDoubleClick={() => router.push("/sidang/baru")}
          className={cx(
            "flex min-h-[420px] flex-col gap-4 rounded-[6px] border-2 p-7 text-left transition-[transform,background,border-color] duration-200 ease-[var(--ease-pen)] hover:-translate-y-[3px]",
            o ? "border-ink bg-sheet" : "border-rule bg-transparent",
          )}
        >
          <div className="flex w-full items-center justify-between">
            <span className="mono text-[11px] tracking-[0.1em] text-ink-soft">PAKAI YANG LAMA</span>
            <Radio on={o} />
          </div>
          <div className="relative aspect-[1440/820] w-full overflow-hidden rounded-[4px] border border-rule bg-map">
            <MiniMap pins={weak.map((w) => ({ x: w.x, y: w.y, color: PIN_COLOR[w.risk] }))} />
          </div>
          <p className="serif text-[22px] leading-[1.25]">{thesis!.shortTitle}</p>
          <p className="mono text-xs uppercase text-ink-soft">
            {thesis!.pageCount} HLM · {weak.length} TITIK RAWAN · {n} SESI · {fmtDate(thesis!.uploadedAt)}
          </p>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={!o}
          onClick={() => setPick("new")}
          className={cx(
            "flex min-h-[420px] flex-col gap-4 rounded-[6px] border-2 border-dashed p-7 text-left transition-[transform,background,border-color] duration-200 ease-[var(--ease-pen)] hover:-translate-y-[3px]",
            !o ? "border-ink bg-sheet" : "border-pencil bg-transparent",
          )}
        >
          <div className="flex w-full items-center justify-between">
            <span className="mono text-[11px] tracking-[0.1em] text-ink-soft">UNGGAH BARU</span>
            <Radio on={!o} />
          </div>
          <div className="flex w-full flex-1 flex-col items-center justify-center gap-3.5 text-center">
            <UploadDoc />
            <p className="serif text-[30px] leading-[1.15]">
              Revisi terbaru?
              <br />
              Taruh PDF-nya di sini.
            </p>
            <p className="mono text-xs text-ink-soft">PDF · MAKS 25 MB · 300 HLM</p>
          </div>
        </button>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-5">
        <p className="flex-[1_1_400px] text-sm text-ink-soft">
          {o ? "Peta Rawan dan riwayat sesi tetap dipakai." : "Skripsi lama tetap tersimpan. Peta Rawan baru dibuat dari revisimu."}
        </p>
        {o ? (
          <Link href="/sidang/baru" className={btn("red", "lg")}>
            Lanjut ke Atur Sidang
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
          </Link>
        ) : (
          <button type="button" onClick={onNew} className={btn("red", "lg")}>
            Pilih file PDF
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
          </button>
        )}
      </div>
    </main>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span className="flex size-[22px] items-center justify-center rounded-full border-2 border-ink">
      <span className={cx("size-2.5 rounded-full", on ? "bg-ink" : "bg-transparent")} />
    </span>
  );
}

function UploadDoc() {
  return (
    <svg className="float" width="96" height="110" viewBox="0 0 72 84" aria-hidden>
      <rect x="10" y="8" width="56" height="72" rx="2" fill="#E9E3D6" stroke="#D9D2C3" />
      <rect x="4" y="2" width="56" height="72" rx="2" fill="#FBF9F4" stroke="#B8B2A5" />
      <path d="M32 52 V24 M22 34 l10 -10 l10 10" fill="none" stroke="#C8321E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Pilih file + validasi di klien ---------- */

async function inspect(f: File): Promise<Picked | Problem> {
  const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return { kind: "type", text: "File ini bukan PDF." };
  const mb = f.size / 1024 / 1024;
  if (mb > MAX_MB) return { kind: "size", text: `Ukurannya ${mb.toFixed(1).replace(".", ",")} MB. Maksimal ${MAX_MB} MB.` };
  const raw = new TextDecoder("latin1").decode(await f.arrayBuffer());
  if (/\/Encrypt\b/.test(raw)) return { kind: "encrypted", text: "PDF ini dikunci kata sandi." };
  const pages = (raw.match(/\/Type\s*\/Page(?!s)/g) || []).length || 96;
  if (pages > MAX_PAGES) return { kind: "pages", text: `${pages} halaman. Maksimal ${MAX_PAGES} halaman.` };
  if (!/\/Font\b/.test(raw)) return { kind: "scan", text: "PDF ini berupa gambar hasil scan." };
  return { name: f.name, sizeLabel: `${mb.toFixed(1).replace(".", ",")} MB`, pages };
}

function Drop({ onPicked }: { onPicked: (f: Picked) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const take = async (f?: File | null) => {
    if (!f) return;
    const r = await inspect(f);
    if ("kind" in r) setProblem(r);
    else onPicked(r);
  };

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-wrap items-center gap-12 p-6 md:p-12">
      <section className="min-w-0 flex-[1_1_520px]">
        <h1 className="serif text-[44px] leading-none md:text-[52px]">Taruh skripsimu di meja penguji.</h1>
        <button
          type="button"
          onClick={() => ref.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            take(e.dataTransfer.files[0]);
          }}
          className={cx(
            "relative mt-7 block aspect-[1440/820] w-full overflow-hidden rounded-[6px] border-2 border-dashed bg-map transition-colors",
            over ? "border-red-pen" : "border-pencil",
          )}
        >
          <MiniMap grid islandOpacity={[0.12, 0.12, 0.12, 0.12, 0.12]} route={false} stroke={3} />
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <UploadDoc />
            <span className="serif text-[28px]">{over ? "Lepaskan di sini." : "Tarik PDF ke sini, atau klik untuk memilih."}</span>
            <span className="mono text-xs text-ink-soft">PDF · MAKS 25 MB · 300 HLM</span>
          </span>
        </button>
        <input
          ref={ref}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </section>

      <section className="flex flex-[0_1_420px] flex-col gap-6">
        {problem ? (
          <div className="fade-in flex flex-col gap-4 rounded-[6px] border border-rule bg-sheet p-7">
            <span className="mono self-start rounded-full bg-red-pen px-2.5 py-0.5 text-[11px] tracking-[0.1em] text-paper">
              GAGAL · {problem.kind === "scan" ? "PDF HASIL SCAN" : problem.kind === "encrypted" ? "PDF TERKUNCI" : "FILE DITOLAK"}
            </span>
            <svg width="90" height="100" viewBox="0 0 72 84" aria-hidden>
              <rect x="8" y="4" width="56" height="72" rx="2" fill="#FBF9F4" stroke="#B8B2A5" />
              <g fill="#D9D2C3">
                <rect x="16" y="16" width="40" height="22" rx="1" />
                <rect x="16" y="44" width="30" height="4" />
                <rect x="16" y="52" width="36" height="4" />
              </g>
              <path d="M4 80 L68 0" stroke="#C8321E" strokeWidth="3" />
            </svg>
            <p className="serif text-[32px] leading-[1.15]">{problem.text}</p>
            <p className="text-ink-soft">
              {problem.kind === "scan" || problem.kind === "encrypted"
                ? "Ekspor ulang dari Word atau Google Docs, lalu unggah lagi."
                : "Pilih file PDF skripsimu yang lain."}
            </p>
            <button type="button" onClick={() => ref.current?.click()} className={btn("ink", "sm", "self-start")}>
              Pilih file lain
            </button>
          </div>
        ) : (
          <>
            <ol className="flex flex-col">
              {STAGES.map((s) => (
                <li key={s} className="flex items-center gap-3.5 border-b border-rule py-3 opacity-45">
                  <span className="size-7 flex-none rounded-full border-[1.5px] border-pencil" />
                  <span className="flex-1">{s}</span>
                  <span className="mono text-[11px] tracking-[0.08em] text-ink-soft">MENUNGGU</span>
                </li>
              ))}
            </ol>
            <p className="text-[13px] text-ink-soft">PDF hasil scan belum didukung. Maksimal 25 MB, 300 halaman.</p>
          </>
        )}
        <button
          type="button"
          onClick={() => onPicked({ name: "skripsi_dinda_final_v3.pdf", sizeLabel: "2,4 MB", pages: 96 })}
          className="self-start text-sm text-ink-soft underline hover:text-red-pen"
        >
          Belum punya file? Pakai skripsi contoh
        </button>
      </section>
    </main>
  );
}

/* ---------- Progres Bedah Skripsi ---------- */

function Proses({ file }: { file: Picked }) {
  const { setThesis, thesis } = useDB();
  const [k, setK] = useState(0);
  const done = k >= STAGES.length;
  const pins = (thesis?.weaknesses ?? seedWeaknesses()).filter((w) => !w.dismissedAt);

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setK((x) => x + 1), k === 3 ? 1900 : 1300);
    return () => clearTimeout(t);
  }, [k, done]);

  useEffect(() => {
    if (done) setThesis({ name: file.name, sizeLabel: file.sizeLabel });
  }, [done, file, setThesis]);

  const on = (i: number) => (k > i ? 1 : 0.12);

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-wrap items-center gap-12 p-6 md:p-12">
      <section className="min-w-0 flex-[1_1_520px]">
        <h1 className="serif text-[44px] leading-none md:text-[52px]" aria-live="polite">
          {done ? `${pins.length} titik rawan ditemukan.` : "Memetakan skripsimu…"}
        </h1>
        <div className="relative mt-7 aspect-[1440/820] overflow-hidden rounded-[6px] border border-rule bg-map">
          <MiniMap grid islandOpacity={[on(0), on(1), on(2), on(2), on(2)]} route={k > 3} stroke={3} />
          {done &&
            pins.map((w, i) => (
              <span
                key={w.id}
                className="pin-drop absolute size-[26px] rounded-[50%_50%_50%_0]"
                style={{
                  left: `${w.x / 14.4}%`,
                  top: `${w.y / 8.2}%`,
                  margin: "-26px 0 0 -13px",
                  background: PIN_COLOR[w.risk],
                  animationDelay: `${i * 120}ms`,
                }}
              />
            ))}
        </div>
      </section>

      <section className="flex flex-[0_1_420px] flex-col gap-6">
        <div className="flex items-center gap-4 rounded-[6px] border border-rule bg-sheet p-4">
          <div aria-hidden className="relative h-16 w-[52px] flex-none overflow-hidden rounded-[3px] border border-pencil bg-paper">
            <span className="mono absolute inset-x-0 bottom-1 text-center text-[10px] text-red-pen">PDF</span>
            {!done && <span className="scan absolute inset-x-0 h-0.5 bg-red-pen" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{file.name}</p>
            <p className="mono mt-0.5 text-xs text-ink-soft">
              {file.sizeLabel} · {file.pages} halaman
            </p>
          </div>
        </div>

        <ol className="flex flex-col">
          {STAGES.map((label, i) => {
            const d = i < k;
            const r = i === k;
            return (
              <li key={label} className="flex items-center gap-3.5 border-b border-rule py-3 transition-opacity duration-250" style={{ opacity: d || r ? 1 : 0.45 }}>
                <span
                  className={cx(
                    "flex size-7 flex-none items-center justify-center rounded-full border-[1.5px]",
                    d ? "border-ink bg-ink" : r ? "border-ink" : "border-pencil",
                  )}
                >
                  {d && <Check size={14} strokeWidth={3} className="text-paper" aria-hidden />}
                  {r && (
                    <svg className="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16181D" strokeWidth="2.5" aria-hidden>
                      <path d="M12 3a9 9 0 1 1-9 9" />
                    </svg>
                  )}
                </span>
                <span className="flex-1">{label}</span>
                <span className={cx("mono text-[11px] tracking-[0.08em]", d ? "text-pass" : r ? "text-ink" : "text-ink-soft")}>
                  {d ? "SELESAI" : r ? "BERJALAN" : "MENUNGGU"}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center gap-3">
          {done ? (
            <Link href={`/skripsi/${thesis?.id ?? "t-dinda"}/peta-rawan`} className={btn("red", "md")}>
              Buka Peta Rawan
            </Link>
          ) : (
            <span className={btn("red", "md", "pointer-events-none !bg-pencil")}>Buka Peta Rawan</span>
          )}
          <button type="button" onClick={() => setK(0)} className={btn("ghost", "md")}>
            Ulangi
          </button>
        </div>
        <p className="text-[13px] text-ink-soft">PDF hasil scan belum didukung. Maksimal 25 MB, 300 halaman.</p>
      </section>
    </main>
  );
}
