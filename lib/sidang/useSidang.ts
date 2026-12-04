"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FORCE_CLOSE_SEC, MAX_INTERRUPTS_PER_10MIN, SILENCE_END_MS, type Penguji } from "@/lib/config";
import type { Session, Turn } from "@/lib/data/types";
import { useDB } from "@/lib/store";
import { fmtShort, wordCount } from "@/lib/utils";
import { preload, speak, type Playback } from "./audio";
import { countFillers, InterruptDetector, textTrigger, type Trigger } from "./interruptDetector";
import { listen, readLevel, speechSupported } from "./mic";
import {
  CONTOH_PEMBUKA,
  FOKUS,
  FOKUS_TUTUP,
  PEMBUKA,
  PENUTUP,
  PENUTUP_WAKTU,
  PERTANYAAN,
  SELA_PEMBUKA,
  TRANSISI,
  ULANG,
  type Baris,
  type Pertanyaan,
} from "./naskah";
import type { AnswerRecord } from "./penilai";

/* ---------- Langkah sidang (Moderator versi naskah) ---------- */

export type Step =
  | { k: "say"; line: Baris }
  | { k: "answer"; qid: string; penguji: Penguji; tanya: Baris; sela: Baris; cutSec?: number; contoh: string; contohSetelah?: string }
  | { k: "end"; line: Baris };

const answerStep = (p: Pertanyaan): Step => ({
  k: "answer",
  qid: p.id,
  penguji: p.penguji,
  tanya: p.tanya,
  sela: p.sela,
  contoh: p.contoh,
  contohSetelah: p.contohSetelahSela,
});

export function buildSteps(session: Pick<Session, "type" | "durationMin">): { steps: Step[]; questions: Pertanyaan[] } {
  if (session.type === "focus") {
    return {
      steps: [...FOKUS.flatMap((p) => [{ k: "say", line: p.tanya } as Step, answerStep(p)]), { k: "end", line: FOKUS_TUTUP }],
      questions: FOKUS,
    };
  }
  // Ketua wajib memegang giliran pertama dan terakhir.
  const qs = session.durationMin <= 10 ? [PERTANYAAN[0], PERTANYAAN[2], PERTANYAAN[4]] : PERTANYAAN;
  return {
    steps: [
      { k: "say", line: PEMBUKA },
      { k: "answer", qid: "pembuka", penguji: "ketua", tanya: PEMBUKA, sela: SELA_PEMBUKA, cutSec: 120, contoh: CONTOH_PEMBUKA },
      { k: "say", line: TRANSISI },
      ...qs.flatMap((p) => [{ k: "say", line: p.tanya } as Step, answerStep(p)]),
      { k: "end", line: PENUTUP },
    ],
    questions: qs,
  };
}

/* ---------- Hook mesin sidang ---------- */

export type Phase = "intro" | "speaking" | "thinking" | "listening" | "paused" | "resuming" | "blocked" | "ending";

type PartResult = { kind: "done" | "interrupt" | "timeup" | "aborted" | "switch"; trigger?: Trigger | "manual"; text: string; durationSec: number; fillers: number; spokeSec: number };

const BARS = 36;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useSidang(session: Session, onFinish: (records: AnswerRecord[], transcript: Turn[], aborted: boolean) => void) {
  const updateSession = useDB((s) => s.updateSession);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { steps } = useMemo(() => buildSteps(session), [session.type, session.durationMin]);
  const totalSec = session.type === "focus" ? 5 * 60 : session.durationMin * 60;
  const resumable = (session.status === "paused" || session.status === "live") && (session.state?.step ?? 0) > 0;

  const [phase, setPhase] = useState<Phase>(resumable ? "paused" : "intro");
  const [mode, setMode] = useState<"voice" | "text">(session.mode);
  const [scripted, setScripted] = useState(false);
  const [voiceLost, setVoiceLost] = useState(false);
  const [speaker, setSpeaker] = useState<Penguji | null>(null);
  const [talking, setTalking] = useState(false);
  const [caption, setCaption] = useState("");
  const [lean, setLean] = useState(false);
  const [thinkingWho, setThinkingWho] = useState<Penguji | null>(null);
  const [waitingFor, setWaitingFor] = useState<Penguji | null>(null);
  const [student, setStudent] = useState({ text: "", fillers: 0, dim: false });
  const [cut, setCut] = useState<string | null>(null);
  const [flash, setFlash] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array(BARS).fill(0));
  const [elapsed, setElapsed] = useState(session.state?.elapsedSec ?? 0);
  const [stepIdx, setStepIdx] = useState(session.state?.step ?? 0);
  const [draft, setDraftState] = useState("");
  const [warn, setWarn] = useState(false);
  const [questionAt, setQuestionAt] = useState(0);

  const token = useRef(0);
  const stepRef = useRef(stepIdx);
  const elapsedRef = useRef(elapsed);
  const interruptsRef = useRef(session.state?.interruptsUsed ?? 0);
  const recordsRef = useRef<AnswerRecord[]>(session.state?.records ?? []);
  const transcriptRef = useRef<Turn[]>(session.transcript ?? []);
  const playback = useRef<Playback | null>(null);
  const endPart = useRef<((k: PartResult["kind"], t?: PartResult["trigger"]) => void) | null>(null);
  const draftHandler = useRef<((v: string) => void) | null>(null);
  const modeRef = useRef(mode);
  const scriptedRef = useRef(scripted);
  const phaseRef = useRef(phase);
  modeRef.current = mode;
  scriptedRef.current = scripted;
  phaseRef.current = phase;

  const remaining = totalSec - elapsed;
  const timeUp = () => totalSec - elapsedRef.current <= 0;
  const closeSoon = () => totalSec - elapsedRef.current < FORCE_CLOSE_SEC;

  useEffect(() => {
    preload(steps.flatMap((s) => (s.k === "answer" ? [s.sela] : [s.line])));
    preload(Object.values(ULANG));
    if (session.mode === "voice" && !speechSupported()) setScripted(true);
  }, [steps, session.mode]);

  /* Timer sesi: berjalan saat penguji bicara, berpikir, atau mendengar. */
  useEffect(() => {
    const t = setInterval(() => {
      const p = phaseRef.current;
      if (p === "speaking" || p === "thinking" || p === "listening") {
        elapsedRef.current += 0.25;
        setElapsed(elapsedRef.current);
      }
    }, 250);
    return () => clearInterval(t);
  }, []);

  const save = useCallback(
    (status: Session["status"]) =>
      updateSession(session.id, {
        status,
        state: { step: stepRef.current, elapsedSec: elapsedRef.current, interruptsUsed: interruptsRef.current, records: recordsRef.current },
        transcript: transcriptRef.current,
        mode: modeRef.current,
      }),
    [session.id, updateSession],
  );

  const pushTurn = (t: Omit<Turn, "at">) => transcriptRef.current.push({ ...t, at: Math.round(elapsedRef.current) });

  /* ---- Penguji bicara ---- */
  const say = async (line: Baris, alive: () => boolean, opts: { lean?: boolean; keepStudent?: boolean } = {}) => {
    setPhase("speaking");
    setSpeaker(line.penguji);
    setCaption(line.teks);
    setLean(!!opts.lean);
    setTalking(false);
    if (!opts.keepStudent) {
      setStudent({ text: "", fillers: 0, dim: false });
      setCut(null);
    }
    const pb = speak(line, () => alive() && setTalking(true));
    playback.current = pb;
    try {
      await pb.done;
    } catch {
      // Autoplay diblokir browser: minta satu klik.
      if (alive()) {
        token.current++;
        setPhase("blocked");
      }
      return false;
    } finally {
      setTalking(false);
      setLean(false);
    }
    if (alive()) pushTurn({ speaker: line.penguji, text: line.teks });
    return alive();
  };

  /* ---- Mahasiswa menjawab (satu bagian) ---- */
  const answerPart = (st: Extract<Step, { k: "answer" }>, allowInterrupt: boolean, continuation: boolean): Promise<PartResult> =>
    new Promise((resolve) => {
      const t0 = performance.now();
      const det = new InterruptDetector(session.level);
      const cutSec = st.cutSec;
      let text = "";
      let interim = "";
      let started = false;
      let startAt = t0;
      let lastVoice = t0;
      let floor = 0;
      let raf = 0;
      let typing: ReturnType<typeof setInterval> | null = null;
      let listener: { stop: () => void } | null = null;
      let finished = false;

      setPhase("listening");
      setWaitingFor(st.penguji);
      setStudent({ text: "", fillers: 0, dim: false });
      setCut(null);
      setWarn(false);
      setQuestionAt(Math.round(totalSec - elapsedRef.current));

      const markStart = () => {
        if (!started) {
          started = true;
          startAt = performance.now();
          det.markStart(startAt);
        }
      };

      const finish: NonNullable<typeof endPart.current> = (kind, trigger) => {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        if (typing) clearInterval(typing);
        listener?.stop();
        endPart.current = null;
        draftHandler.current = null;
        const now = performance.now();
        const full = (text + " " + interim).trim();
        resolve({
          kind,
          trigger,
          text: full,
          durationSec: Math.round((now - (started ? startAt : t0)) / 100) / 10,
          spokeSec: started ? (now - startAt) / 1000 : 0,
          fillers: countFillers(full),
        });
      };
      endPart.current = finish;

      const checkCut = (now: number) => {
        if (!allowInterrupt) return;
        let trig = det.check(now);
        if (cutSec && trig === "durasi" && (now - startAt) / 1000 < cutSec) trig = null;
        if (cutSec && !trig && started && (now - startAt) / 1000 >= cutSec) trig = "durasi";
        if (trig) finish("interrupt", trig);
      };

      const update = (full: string) => {
        det.feed(full, performance.now());
        setStudent({ text: full, fillers: countFillers(full), dim: false });
      };

      /* Mode teks */
      if (modeRef.current === "text") {
        setDraftState("");
        draftHandler.current = (v: string) => {
          text = v;
          if (v.trim()) markStart();
          const n = wordCount(v);
          setWarn(n > 90);
          if (allowInterrupt && textTrigger(n)) finish("interrupt", "kata");
        };
        const tick = () => {
          if (timeUp()) return finish("timeup");
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return;
      }

      /* Mode suara dengan naskah contoh (tanpa pengenalan suara) */
      if (scriptedRef.current) {
        const src = continuation ? st.contohSetelah ?? "Baik. Intinya, " + st.contoh.replace(/\b(e{2,}|emm|eee…|eh)\b[,…]*/gi, "").trim() : st.contoh;
        const words = src.split(/\s+/);
        let i = 0;
        typing = setInterval(() => {
          if (i < words.length) {
            markStart();
            text = words.slice(0, ++i).join(" ");
            update(text);
            const b = Array.from({ length: BARS }, () => 0.25 + Math.random() * 0.75);
            setBars(b);
            checkCut(performance.now());
          } else {
            setBars(Array(BARS).fill(0));
            if (performance.now() - lastVoice > 900) finish("done");
          }
          if (i < words.length) lastVoice = performance.now();
          if (timeUp()) finish("timeup");
        }, 360);
        return;
      }

      /* Mode suara sungguhan */
      listener = listen(
        (fin, int) => {
          text = fin;
          interim = int;
          const full = (fin + " " + int).trim();
          if (full) {
            markStart();
            lastVoice = performance.now();
          }
          update(full);
        },
        () => {
          // Suara terputus: lanjut dengan mengetik.
          setVoiceLost(true);
          setMode("text");
          finish("switch");
        },
      );

      const hist: number[] = Array(BARS).fill(0);
      const loop = () => {
        const now = performance.now();
        const lvl = readLevel();
        if (now - t0 < 400) floor = Math.max(floor, lvl);
        const thr = Math.max(0.08, floor * 2.2);
        if (lvl > thr && now - t0 > 400) {
          markStart();
          lastVoice = now;
        }
        hist.push(lvl);
        hist.shift();
        setBars([...hist]);
        checkCut(now);
        if (started && (text || interim) && now - lastVoice > SILENCE_END_MS) return finish("done");
        if (timeUp()) return finish("timeup");
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });

  const answer = async (st: Extract<Step, { k: "answer" }>, alive: () => boolean): Promise<"done" | "timeup" | "aborted"> => {
    const limit = Math.max(1, Math.round((session.durationMin / 10) * MAX_INTERRUPTS_PER_10MIN));
    let continuation = false;
    let canCut = interruptsRef.current < limit;

    for (;;) {
      const r = await answerPart(st, canCut, continuation);
      if (!alive() || r.kind === "aborted") return "aborted";
      if (r.kind === "switch") continue;

      recordsRef.current.push({
        qid: st.qid,
        text: r.text,
        durationSec: r.durationSec,
        fillers: r.fillers,
        interrupted: r.kind === "interrupt",
        continuation,
      });
      pushTurn({
        speaker: "student",
        text: r.text,
        interrupted: r.kind === "interrupt",
        interruptReason: r.kind === "interrupt" ? (r.trigger === "manual" ? "manual" : (r.trigger ?? undefined) || undefined) : undefined,
        durationSec: r.durationSec,
        fillers: r.fillers,
      });

      if (r.kind === "timeup") return "timeup";
      if (r.kind === "done") return "done";

      // Selaan: garis merah, penguji condong ke depan, lalu memotong.
      interruptsRef.current++;
      canCut = false;
      continuation = true;
      setBars(Array(BARS).fill(0.05));
      setStudent((s) => ({ ...s, text: r.text || s.text, dim: true }));
      setCut(modeRef.current === "text" ? `DIPOTONG · ${wordCount(r.text)} KATA` : `DIPOTONG · ${fmtShort(Math.max(r.spokeSec, r.durationSec))}`);
      setFlash((f) => f + 1);
      await sleep(350);
      if (!alive()) return "aborted";
      const ok = await say(st.sela, alive, { lean: true, keepStudent: true });
      if (!ok) return "aborted";
      if (closeSoon()) return "timeup";
    }
  };

  const think = async (who: Penguji | null, alive: () => boolean) => {
    setPhase("thinking");
    setThinkingWho(who);
    setSpeaker(null);
    await sleep(800 + Math.random() * 600);
    return alive();
  };

  const finishSession = (aborted: boolean) => {
    setPhase("ending");
    setSpeaker(null);
    stepRef.current = steps.length;
    onFinish(recordsRef.current, transcriptRef.current, aborted);
  };

  const runFrom = async (start: number, resume = false) => {
    const my = ++token.current;
    const alive = () => token.current === my;
    let i = start;

    if (resume) {
      const st = steps[i];
      if (st?.k === "answer") {
        if (!(await say(ULANG[st.penguji], alive))) return;
        if (!(await say(st.tanya, alive))) return;
      }
    }

    while (alive() && i < steps.length) {
      stepRef.current = i;
      setStepIdx(i);
      save("live");
      const st = steps[i];

      if (st.k === "say") {
        if (!(await say(st.line, alive))) return;
        i++;
        continue;
      }

      if (st.k === "end") {
        if (!(await say(st.line, alive))) return;
        return finishSession(false);
      }

      const r = await answer(st, alive);
      if (r === "aborted" || !alive()) return;
      // tutup_sidang dipaksa saat sisa waktu < 90 detik.
      if (r === "timeup" || closeSoon()) {
        const last = steps[steps.length - 1] as Extract<Step, { k: "end" }>;
        if (!(await think("ketua", alive))) return;
        stepRef.current = steps.length - 1;
        if (!(await say(session.type === "focus" ? last.line : PENUTUP_WAKTU, alive))) return;
        return finishSession(false);
      }
      const next = steps[i + 1];
      if (!(await think(next && next.k !== "answer" ? next.line.penguji : null, alive))) return;
      i++;
    }
  };

  /* ---- Mulai ---- */
  useEffect(() => {
    if (resumable) return;
    const t = setTimeout(() => runFrom(0), 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      token.current++;
      playback.current?.stop();
      endPart.current?.("aborted");
    },
    [],
  );

  /* ---- Aksi ---- */
  const stopAll = () => {
    token.current++;
    playback.current?.stop();
    endPart.current?.("aborted");
    setTalking(false);
  };

  const pause = () => {
    if (phaseRef.current === "paused" || phaseRef.current === "ending") return;
    stopAll();
    setPhase("paused");
    save("paused");
  };

  const resume = async () => {
    setPhase("resuming");
    save("live");
    await sleep(3000);
    if (phaseRef.current !== "resuming") return;
    runFrom(stepRef.current, true);
  };

  const unblock = () => runFrom(stepRef.current);

  const finishAnswer = () => endPart.current?.("done");
  const forceInterrupt = () => endPart.current?.("interrupt", "manual");
  const skip = () => {
    if (phaseRef.current === "speaking") playback.current?.stop();
    else if (phaseRef.current === "listening") endPart.current?.("done");
  };
  const end = () => {
    stopAll();
    finishSession(true);
  };
  const setDraft = (v: string) => {
    setDraftState(v);
    draftHandler.current?.(v);
  };

  const answerSteps = steps.filter((s) => s.k === "answer").length;
  const answeredSteps = steps.slice(0, stepIdx + 1).filter((s) => s.k === "answer").length;

  return {
    phase,
    mode,
    scripted,
    setScripted,
    voiceLost,
    speaker,
    talking,
    caption,
    lean,
    thinkingWho,
    waitingFor,
    student,
    cut,
    flash,
    bars,
    elapsed,
    remaining,
    totalSec,
    draft,
    setDraft,
    warn,
    questionAt,
    turn: { now: Math.max(1, answeredSteps), total: answerSteps },
    actions: { pause, resume, unblock, finishAnswer, forceInterrupt, skip, end },
  };
}
