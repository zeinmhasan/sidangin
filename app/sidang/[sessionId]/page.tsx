"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, Keyboard, Mic, MicOff, Pause, Play, Square } from "lucide-react";
import { Bars, Panel, SPOT, Thinking } from "@/components/ruang-sidang/Stage";
import { Gate, Logo, Pill, btn } from "@/components/ui";
import { LEVELS, PENGUJI, TEXT_MODE_WORD_LIMIT, type Penguji } from "@/lib/config";
import type { Session } from "@/lib/data/types";
import { useDB } from "@/lib/store";
import { scoreSession } from "@/lib/sidang/penilai";
import { buildSteps, useSidang } from "@/lib/sidang/useSidang";
import { cx, fmtClock, wordCount } from "@/lib/utils";

export default function RuangSidangPage() {
  return (
    <Gate needThesis>
      <Loader />
    </Gate>
  );
}

function Loader() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const session = useDB((s) => s.sessions.find((x) => x.id === sessionId));
  const closed = session?.status === "closed";

  useEffect(() => {
    if (closed) router.replace(`/sidang/${sessionId}/rapor`);
  }, [closed, router, sessionId]);

  if (!session) return <Missing />;
  if (closed) return null;
  return <Room session={session} />;
}

function Missing() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink text-paper">
      <p className="serif text-4xl">Sesi ini tidak ditemukan.</p>
      <Link href="/beranda" className={btn("paper", "md")}>
        Kembali ke Beranda
      </Link>
    </div>
  );
}

function Room({ session }: { session: Session }) {
  const router = useRouter();
  const updateSession = useDB((s) => s.updateSession);

  const e = useSidang(session, (records, transcript) => {
    const { questions } = buildSteps(session);
    const report = scoreSession(records, questions);
    updateSession(session.id, { status: "closed", report, transcript, state: undefined });
    router.replace(`/sidang/${session.id}/rapor`);
  });

  const [help, setHelp] = useState(false);
  const voice = e.mode === "voice";
  const listening = e.phase === "listening";
  const active = e.phase === "speaking" ? e.speaker : e.phase === "listening" ? e.waitingFor : e.phase === "thinking" ? e.thinkingWho : e.speaker;
  const spot = listening ? SPOT.student : e.phase === "speaking" && e.speaker ? SPOT[e.speaker] : SPOT.none;
  const lastTwo = e.remaining <= 120;
  const paused = e.phase === "paused" || e.phase === "resuming";

  /* Pintasan keyboard (juga untuk perekaman video demo). */
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const typing = ev.target instanceof HTMLTextAreaElement || ev.target instanceof HTMLInputElement;
      if (ev.key === "Escape") return e.actions.pause();
      if (typing) return;
      const k = ev.key.toLowerCase();
      if (ev.key === " " && voice) {
        ev.preventDefault();
        e.actions.finishAnswer();
      } else if (k === "p") e.actions.forceInterrupt();
      else if (k === "n") e.actions.skip();
      else if (k === "s" && voice) e.setScripted(!e.scripted);
      else if (ev.key === "?") setHelp((h) => !h);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [e, voice]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink text-paper">
      <div
        aria-hidden
        className="absolute inset-0 transition-[background] duration-300"
        style={{ background: `radial-gradient(circle at ${spot}, #2E3139 0%, #22252C 18%, #16181D 42%)`, opacity: paused ? 0.35 : 1 }}
      />
      {e.cut && <div key={e.flash} aria-hidden className="cut-flash pointer-events-none absolute inset-0" />}

      <header className="relative flex items-center gap-3.5 px-6 py-5 sm:px-10">
        <Logo size={24} href={null} dark />
        <Pill tone={session.level === "killer" ? "red-line" : "dark"}>{LEVELS[session.level].upper}</Pill>
        {!voice && (
          <Pill tone="dark">
            <Keyboard size={14} strokeWidth={1.5} aria-hidden />
            MODE TEKS
          </Pill>
        )}
        {voice && e.scripted && (
          <Pill tone="dark" className="max-sm:hidden">
            NASKAH CONTOH
          </Pill>
        )}
        <span className="flex-1" />
        <Clock size={18} strokeWidth={1.5} className="text-ash" aria-hidden />
        <span className={cx("mono text-[30px] font-medium transition-colors", lastTwo && "text-red-soft", paused && "breath-text text-ash")} aria-label="Sisa waktu">
          {fmtClock(e.remaining)}
        </span>
      </header>

      {voiceLostBanner(e.voiceLost)}

      <div className={cx("relative flex flex-1 flex-col transition-[filter,opacity] duration-600", paused && "pointer-events-none opacity-35 blur-[3px] grayscale")}>
        <Panel active={active} talking={e.talking} lean={e.lean} level={session.level} dimActive={listening && voice} reading={listening && !voice} compact={!voice} />

        {voice ? (
          <>
            <section className="relative mx-auto box-border min-h-[150px] w-full max-w-[820px] flex-1 px-6 pt-7 text-center">
              {e.phase === "intro" && <p className="serif fade-in text-[30px] text-fog">Ketua Sidang akan membuka sidang…</p>}
              {e.phase === "thinking" && <Thinking who={e.thinkingWho} />}
              {(e.phase === "speaking" || listening) && e.caption && (
                <p key={e.caption} className="serif fade-in text-[30px] leading-[1.25] md:text-[38px]" aria-live="polite">
                  {e.caption}
                </p>
              )}
              {listening && active && <p className="fade-in mt-[18px] text-[15px] text-ash">{PENGUJI[active].nama} menunggu jawabanmu</p>}
            </section>

            <section className="relative mx-auto box-border w-full max-w-[760px] px-6">
              <div className="flex items-center justify-center gap-4">
                <span className="mono text-xs tracking-[0.1em] text-ash">KAMU</span>
                <Bars values={e.bars} live={listening} cut={!!e.cut} />
                {e.student.fillers > 0 && (
                  <span key={e.student.fillers} className="mono pop rounded-full bg-red-pen px-2.5 py-0.5 text-[13px] text-paper">
                    eee ×{e.student.fillers}
                  </span>
                )}
              </div>
              <div className="relative mt-2 min-h-14 text-center">
                {e.student.text ? (
                  <p className={cx("fade-in text-lg leading-[1.5] transition-colors", e.student.dim ? "text-ash-dim" : "text-paper")}>{e.student.text}</p>
                ) : listening ? (
                  <p className="text-[15px] text-ash-dim">{e.scripted ? "Menjawab dengan naskah contoh…" : "Silakan bicara. Takarirmu muncul di sini."}</p>
                ) : null}
                {e.cut && (
                  <div className="absolute -left-6 -right-6 top-6 flex items-center" role="img" aria-label={`Jawaban ${e.cut.toLowerCase()}`}>
                    <span className="slash h-[3px] flex-1 bg-red-pen" />
                    <span className="mono pop ml-2 whitespace-nowrap rounded-[2px] bg-red-pen px-2.5 py-[3px] text-xs tracking-[0.1em]">{e.cut}</span>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <TextAnswer e={e} active={active} />
        )}

        <footer className={cx("relative grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 pb-7 pt-4 sm:px-10", !voice && "pt-2")}>
          <div className="flex items-center gap-2 text-xs text-ash-dim max-sm:hidden">
            <button type="button" onClick={() => setHelp((h) => !h)} className="mono rounded-[4px] border border-edge px-2 py-1 hover:text-paper" aria-expanded={help}>
              ?
            </button>
            <span className="mono">
              GILIRAN {e.turn.now} / {e.turn.total}
            </span>
          </div>
          {voice ? (
            <div className="relative size-[88px]">
              {listening && <span aria-hidden className="ring absolute inset-0 rounded-full border-2 border-paper" />}
              <button
                type="button"
                onClick={e.actions.finishAnswer}
                disabled={!listening}
                aria-label={listening ? "Selesai menjawab (Spasi)" : "Mikrofon menunggu giliranmu"}
                title={listening ? "Selesai menjawab (Spasi)" : undefined}
                className={cx(
                  "absolute inset-0 flex items-center justify-center rounded-full transition-colors",
                  listening ? "bg-paper text-ink" : "bg-slate text-ash disabled:cursor-default",
                )}
              >
                {listening ? <Mic size={30} strokeWidth={1.5} /> : <MicOff size={28} strokeWidth={1.5} />}
              </button>
            </div>
          ) : (
            <span />
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={e.actions.pause}
              aria-label="Jeda"
              className="flex size-12 items-center justify-center rounded-full border border-edge text-paper hover:border-ash"
            >
              <Pause size={18} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={e.actions.end}
              aria-label="Akhiri sidang"
              className="flex size-12 items-center justify-center rounded-full border border-red-deep text-red-soft hover:border-red-pen"
            >
              <Square size={18} strokeWidth={1.5} />
            </button>
          </div>
        </footer>
      </div>

      {help && <Help onClose={() => setHelp(false)} voice={voice} />}
      {e.phase === "paused" && <PausedCard e={e} />}
      {e.phase === "resuming" && <Resuming e={e} />}
      {e.phase === "blocked" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/70">
          <button type="button" onClick={e.actions.unblock} className={btn("red", "lg")}>
            <Play size={18} strokeWidth={1.5} aria-hidden />
            Nyalakan suara penguji
          </button>
        </div>
      )}
      {e.phase === "ending" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-ink/80">
          <p className="serif text-3xl">Sidang ditutup.</p>
          <p className="text-ash">Penguji sedang menulis rapormu…</p>
        </div>
      )}
    </div>
  );
}

function voiceLostBanner(lost: boolean) {
  if (!lost) return null;
  return (
    <div className="relative mx-auto mb-2 flex items-center gap-3 rounded-[4px] border border-red-deep px-4 py-2 text-sm text-red-soft">
      <MicOff size={18} strokeWidth={1.5} aria-hidden />
      Suara terputus. Lanjut dengan mengetik.
    </div>
  );
}

type Engine = ReturnType<typeof useSidang>;

function TextAnswer({ e, active }: { e: Engine; active: Penguji | null }) {
  const listening = e.phase === "listening";
  const n = wordCount(e.draft);
  const r = Math.min(1, n / TEXT_MODE_WORD_LIMIT);
  const meterC = e.warn ? "#F07A66" : r > 0.5 ? "#C9A227" : "#9A9EA8";
  const who = active;

  return (
    <>
      <main className="relative mx-auto box-border flex w-full max-w-[760px] flex-1 flex-col gap-5 px-6 pt-7">
        <div className="min-h-[120px] text-center">
          {e.phase === "intro" && <p className="serif fade-in text-[28px] text-fog">Ketua Sidang akan membuka sidang…</p>}
          {e.phase === "thinking" && <Thinking who={e.thinkingWho} />}
          {(e.phase === "speaking" || listening) && (
            <>
              {who && (
                <p className="mono text-xs tracking-[0.08em] text-red-soft">
                  {PENGUJI[who].upper} · {fmtClock(e.questionAt || e.remaining)}
                </p>
              )}
              <p key={e.caption} className="serif fade-in mt-1.5 text-[32px] leading-[1.25]">
                {e.caption}
              </p>
            </>
          )}
          {e.cut && (
            <div className="mt-3 flex items-center" role="img" aria-label={`Jawaban ${e.cut.toLowerCase()}`}>
              <span className="slash h-[3px] flex-1 bg-red-pen" />
              <span className="mono pop ml-2 rounded-[2px] bg-red-pen px-2.5 py-[3px] text-xs tracking-[0.1em]">{e.cut}</span>
            </div>
          )}
        </div>
        {listening && e.warn && (
          <p className="mono fade-in text-center text-xs tracking-[0.08em] text-red-soft">JAWABANMU MULAI MELEBAR · PENGUJI AKAN MEMOTONG</p>
        )}
      </main>

      <div className="relative mx-auto box-border w-full max-w-[760px] px-6">
        <div className={cx("rounded-[6px] border bg-[#1E2026] transition-colors duration-200", e.warn && listening ? "border-red-pen" : "border-edge")}>
          <label htmlFor="jawab" className="mono block px-4 pt-3 text-[11px] tracking-[0.1em] text-ash">
            JAWABANMU
          </label>
          <textarea
            id="jawab"
            value={e.draft}
            disabled={!listening}
            autoFocus
            onChange={(ev) => e.setDraft(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === "Enter" && !ev.shiftKey) {
                ev.preventDefault();
                if (e.draft.trim()) e.actions.finishAnswer();
              }
            }}
            placeholder={listening ? "Ketik jawabanmu…" : "Tunggu penguji selesai bicara…"}
            className="mt-1 mb-2 block h-28 w-full resize-none overflow-y-auto border-none bg-transparent px-4 py-0 text-[17px] leading-[1.6] text-paper outline-none placeholder:text-ash-dim disabled:opacity-50"
          />
          <div className="flex items-center gap-3.5 border-t border-slate py-2.5 pl-4 pr-3">
            <span className="h-1 flex-1 overflow-hidden rounded-[2px] bg-slate">
              <span className="block h-full transition-[width,background] duration-150" style={{ width: `${r * 100}%`, background: meterC }} />
            </span>
            <span className="mono min-w-[84px] text-right text-xs" style={{ color: meterC }}>
              {n} / {TEXT_MODE_WORD_LIMIT} kata
            </span>
            <button
              type="button"
              onClick={e.actions.finishAnswer}
              disabled={!listening || !e.draft.trim()}
              aria-label="Kirim jawaban"
              className="flex size-11 items-center justify-center rounded-full bg-paper text-ink disabled:opacity-40"
            >
              <ArrowRight size={18} strokeWidth={1.8} />
            </button>
          </div>
        </div>
        <p className="mt-2.5 text-center text-[13px] text-ash-dim">
          Enter untuk kirim · Shift+Enter untuk baris baru · Penguji menyela kalau lebih dari {TEXT_MODE_WORD_LIMIT} kata
        </p>
      </div>
    </>
  );
}

function PausedCard({ e }: { e: Engine }) {
  return (
    <main className="absolute inset-0 z-10 flex items-end justify-center px-6 pb-16">
      <div className="fade-in w-full max-w-[560px] rounded-[6px] bg-paper px-10 py-9 text-center text-ink">
        <Pause size={56} strokeWidth={1.2} className="mx-auto" aria-hidden />
        <h1 className="serif mt-2.5 text-5xl leading-none">Sidang dijeda.</h1>
        <p className="mt-2.5 text-ink-soft">Tarik napas dulu. Penguji menunggu.</p>
        <div className="mt-[22px] flex flex-wrap justify-center gap-7 border-y border-rule py-3.5">
          <span className="mono text-[13px]">
            GILIRAN {e.turn.now} / {e.turn.total}
          </span>
          <span className="mono text-[13px]">SISA {fmtClock(e.remaining)}</span>
          <span className="mono inline-flex items-center gap-1.5 text-[13px] text-pass">
            <Check size={14} strokeWidth={2.5} aria-hidden />
            TERSIMPAN
          </span>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={e.actions.resume} className={btn("red", "lg")} autoFocus>
            <Play size={18} fill="currentColor" aria-hidden />
            Lanjutkan
          </button>
          <Link href="/beranda" className={btn("outline", "lg")}>
            Lanjut nanti
          </Link>
        </div>
        <p className="mt-4 text-[13px] text-ink-soft">Bisa dilanjutkan dari Beranda, bahkan setelah halaman ditutup.</p>
      </div>
    </main>
  );
}

function Resuming({ e }: { e: Engine }) {
  return (
    <main className="absolute inset-0 z-10 flex items-end justify-center px-6 pb-24">
      <div className="fade-in text-center">
        <p className="mono text-xs tracking-[0.1em] text-ash">MELANJUTKAN DARI GILIRAN {e.turn.now}</p>
        <div className="relative mt-2.5 h-[150px]" aria-live="polite">
          {["3", "2", "1"].map((n, i) => (
            <span key={n} className="serif count absolute left-1/2 -ml-10 w-20 text-[140px] leading-none" style={{ animationDelay: `${i}s` }}>
              {n}
            </span>
          ))}
        </div>
        <p className="serif max-w-[640px] text-[30px]">“Kita ulang pertanyaan terakhir.”</p>
      </div>
    </main>
  );
}

function Help({ onClose, voice }: { onClose: () => void; voice: boolean }) {
  const rows: [string, string][] = [
    ...(voice ? ([["Spasi", "selesai menjawab"]] as [string, string][]) : []),
    ["P", "paksa penguji memotong"],
    ["N", "lewati kalimat penguji / akhiri giliran"],
    ...(voice ? ([["S", "jawab dengan naskah contoh"]] as [string, string][]) : []),
    ["Esc", "jeda"],
  ];
  return (
    <div className="fade-in absolute bottom-24 left-6 z-10 w-[300px] rounded-[6px] border border-edge bg-night p-4 text-sm sm:left-10">
      <div className="mb-2 flex items-center justify-between">
        <p className="mono text-[11px] tracking-[0.1em] text-ash">PINTASAN</p>
        <button type="button" onClick={onClose} className="text-ash hover:text-paper" aria-label="Tutup pintasan">
          ×
        </button>
      </div>
      {rows.map(([k, v]) => (
        <p key={k} className="flex gap-3 py-1">
          <kbd className="mono min-w-12 rounded-[3px] border border-edge px-1.5 text-center text-xs leading-5">{k}</kbd>
          <span className="text-fog">{v}</span>
        </p>
      ))}
    </div>
  );
}

