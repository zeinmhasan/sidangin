"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Activity, ArrowRight, Ban, FileText, Lock, Trash2, UserRound } from "lucide-react";
import { CountdownRing } from "@/components/Countdown";
import { Gate, Logo, btn } from "@/components/ui";
import { useDB } from "@/lib/store";
import { cx, daysUntil } from "@/lib/utils";

const field = "flex flex-col gap-1.5 text-sm";
const input = "min-h-11 rounded-[4px] border border-rule bg-sheet px-3.5 py-3 text-base text-ink";

export default function OnboardingPage() {
  return (
    <Gate onboarding>
      <Onboarding />
    </Gate>
  );
}

function Onboarding() {
  const router = useRouter();
  const { profile, completeOnboarding } = useDB();
  const [step, setStep] = useState(0);
  const [agree, setAgree] = useState(false);
  const [p, setP] = useState(profile);
  const locked = step === 2 && !agree;
  const days = daysUntil(p.defenseDate || "2026-12-24");

  const next = () => {
    if (locked) return;
    if (step < 2) return setStep(step + 1);
    completeOnboarding(p);
    router.push("/beranda");
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="flex items-center gap-8 px-6 py-6 sm:px-12">
        <Logo href={null} />
        <div className="relative mx-auto h-10 max-w-[520px] flex-1">
          <svg aria-hidden viewBox="0 0 520 40" width="100%" height="40" preserveAspectRatio="none">
            <path className="flow" d="M20 20 C140 0 140 40 260 20 C380 0 380 40 500 20" fill="none" stroke="#B8B2A5" strokeWidth="2" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-between">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cx(
                  "mono flex size-8 items-center justify-center rounded-full border-[1.5px] border-ink text-[13px] transition-colors duration-200",
                  i <= step ? "bg-ink text-paper" : "bg-paper text-ink",
                )}
              >
                {i + 1}
              </span>
            ))}
          </div>
        </div>
        <span className="mono text-[13px] text-ink-soft">{step + 1}/3</span>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16 pt-6 sm:px-12">
        {step === 0 && (
          <div key="s0" className="slide-in flex w-full max-w-[1080px] flex-wrap items-center gap-16">
            <div className="flex flex-[1_1_420px] flex-col gap-4">
              <h1 className="serif mb-2 text-[56px] leading-none">Kenalan dulu.</h1>
              <label className={field}>
                Nama panggilan
                <input className={input} value={p.nickname} onChange={(e) => setP({ ...p, nickname: e.target.value })} />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={field}>
                  Kampus
                  <input className={input} value={p.campus} onChange={(e) => setP({ ...p, campus: e.target.value })} />
                </label>
                <label className={field}>
                  Prodi
                  <input className={input} value={p.studyProgram} onChange={(e) => setP({ ...p, studyProgram: e.target.value })} />
                </label>
              </div>
              <div className={field}>
                Jenjang
                <div className="flex gap-2">
                  {(["S1", "S2", "S3"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setP({ ...p, degree: d })}
                      aria-pressed={p.degree === d}
                      className={cx("min-h-11 rounded-full border border-ink px-5 text-sm font-medium", p.degree === d ? "bg-ink text-paper" : "bg-transparent text-ink")}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <label className={field}>
                Tanggal sidang
                <input className={input} type="date" value={p.defenseDate} onChange={(e) => setP({ ...p, defenseDate: e.target.value })} />
              </label>
            </div>
            <div className="flex flex-none justify-center max-md:w-full">
              <CountdownRing days={days} label="hari menuju sidang" big={120} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div key="s1" className="slide-in flex w-full max-w-[1000px] flex-wrap items-center gap-16">
            <div className="relative h-[380px] flex-[0_0_340px]">
              <div className="absolute left-[30px] top-5 h-[340px] w-[260px] -rotate-3 rounded-[4px] border border-rule bg-sheet px-7 py-8">
                <div aria-hidden className="flex flex-col gap-3">
                  {[90, 75, 85, 60, 80].map((w) => (
                    <span key={w} className="h-2 bg-track" style={{ width: `${w}%` }} />
                  ))}
                </div>
                <svg width="200" height="60" viewBox="0 0 200 60" className="mt-4" aria-hidden>
                  <path d="M4 30 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#C8321E" strokeWidth="2" />
                </svg>
              </div>
              <span className="stamp serif absolute bottom-10 right-0 -rotate-12 rounded-[4px] border-[3px] border-red-pen bg-paper/85 px-[18px] py-1.5 text-[34px] text-red-pen">
                bisa keliru
              </span>
            </div>
            <div className="flex-[1_1_380px]">
              <h1 className="serif text-[56px] leading-none">
                Penguji AI juga
                <br />
                bisa salah.
              </h1>
              <div className="mt-7 flex flex-col gap-4 text-[17px]">
                <p className="flex items-center gap-3.5">
                  <FileText size={24} strokeWidth={1.5} aria-hidden />
                  Selalu cek halaman buktinya.
                </p>
                <p className="flex items-center gap-3.5">
                  <Activity size={24} strokeWidth={1.5} aria-hidden />
                  Skor latihan bukan prediksi nilai asli.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div key="s2" className="slide-in flex w-full max-w-[1000px] flex-wrap items-center gap-16">
            <div className="relative flex size-[300px] flex-none items-center justify-center rounded-full bg-ink text-paper">
              <Lock size={120} strokeWidth={1} aria-hidden />
              <span className="absolute left-1/2 top-[58%] size-3 -translate-x-1/2 rounded-full bg-red-pen" aria-hidden />
            </div>
            <div className="flex-[1_1_400px]">
              <h1 className="serif text-[56px] leading-none">Skripsimu tetap milikmu.</h1>
              <div className="mt-7 grid grid-cols-3 gap-4 text-center text-sm">
                <div className="flex flex-col items-center">
                  <UserRound size={32} strokeWidth={1.5} aria-hidden />
                  <p className="mt-1.5">Hanya untuk sesimu</p>
                </div>
                <div className="flex flex-col items-center">
                  <Ban size={32} strokeWidth={1.5} aria-hidden />
                  <p className="mt-1.5">Tidak melatih model</p>
                </div>
                <div className="flex flex-col items-center">
                  <Trash2 size={32} strokeWidth={1.5} aria-hidden />
                  <p className="mt-1.5">Hapus kapan saja</p>
                </div>
              </div>
              <label className="mt-7 flex cursor-pointer items-center gap-3 rounded-[4px] border border-rule bg-sheet px-4 py-3.5 text-[15px]">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="size-[22px] accent-ink" />
                Saya setuju dengan ketentuan privasi ini
              </label>
            </div>
          </div>
        )}
      </main>

      <footer className="mx-auto flex w-full max-w-[1080px] items-center justify-between px-6 pb-10 sm:px-12">
        <button type="button" onClick={() => setStep(Math.max(0, step - 1))} className={btn("ghost", "md", step === 0 ? "invisible" : "")}>
          Kembali
        </button>
        <button type="button" onClick={next} disabled={locked} className={btn("red", "md")}>
          {step === 2 ? "Masuk ke Beranda" : "Lanjut"}
          <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
        </button>
      </footer>
    </div>
  );
}
