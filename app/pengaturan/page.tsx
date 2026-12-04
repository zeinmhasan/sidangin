"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, LogOut, RotateCcw, Trash2 } from "lucide-react";
import { AppHeader, Gate, ThesisIcon, btn } from "@/components/ui";
import { closedSessions, useDB } from "@/lib/store";
import { fmtDate } from "@/lib/utils";

export default function PengaturanPage() {
  return (
    <Gate>
      <Pengaturan />
    </Gate>
  );
}

const field = "flex flex-col gap-1.5 text-sm";
const input = "min-h-11 rounded-[4px] border border-rule bg-sheet px-3.5 py-3 text-base text-ink";

function Pengaturan() {
  const router = useRouter();
  const { profile, thesis, sessions, updateProfile, deleteThesis, logout, resetDemo, emptyDemo } = useDB();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [saved, setSaved] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const n = closedSessions(sessions).length;
  const ok = typed.trim().toUpperCase() === "HAPUS" || (thesis && typed.trim().toLowerCase() === thesis.title.toLowerCase());

  const edit = (p: Parameters<typeof updateProfile>[0]) => {
    updateProfile(p);
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  };

  const doDelete = () => {
    if (!ok) return;
    deleteThesis();
    setOpen(false);
    setTyped("");
    setDeleted(true);
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppHeader />
      <main className="mx-auto box-border flex max-w-[880px] flex-col gap-12 px-6 pb-[72px] pt-12">
        <div className="flex items-end justify-between gap-4">
          <h1 className="serif text-[56px] leading-none">Pengaturan</h1>
          {saved && (
            <span className="mono fade-in inline-flex items-center gap-1.5 text-xs text-pass">
              <Check size={14} strokeWidth={2.5} aria-hidden />
              TERSIMPAN
            </span>
          )}
        </div>

        <section className="flex flex-wrap items-start gap-8">
          <div className="flex size-24 flex-none items-center justify-center rounded-full bg-ink text-paper">
            <span className="serif text-5xl">{profile.nickname.charAt(0).toUpperCase()}</span>
          </div>
          <div className="grid flex-[1_1_400px] grid-cols-1 gap-4 sm:grid-cols-2">
            <label className={field}>
              Nama panggilan
              <input className={input} value={profile.nickname} onChange={(e) => edit({ nickname: e.target.value })} />
            </label>
            <label className={field}>
              Tanggal sidang
              <input className={input} type="date" value={profile.defenseDate} onChange={(e) => edit({ defenseDate: e.target.value })} />
            </label>
            <label className={field}>
              Kampus
              <input className={input} value={profile.campus} onChange={(e) => edit({ campus: e.target.value })} />
            </label>
            <label className={field}>
              Prodi
              <input className={input} value={`${profile.studyProgram}`} onChange={(e) => edit({ studyProgram: e.target.value })} />
            </label>
          </div>
        </section>

        <section className="border-t border-rule pt-8">
          <p className="lbl">SKRIPSI TERSIMPAN</p>
          {thesis ? (
            <div className="mt-4 flex flex-wrap items-center gap-5">
              <ThesisIcon width={64} height={76} />
              <div className="flex-[1_1_300px]">
                <p className="serif text-[22px] leading-[1.25]">{thesis.title}</p>
                <p className="mono mt-1 text-xs text-ink-soft">
                  {thesis.pageCount} hlm · diunggah {fmtDate(thesis.uploadedAt)} · {n} sesi
                </p>
              </div>
              <button type="button" onClick={() => setOpen(true)} className={btn("outline", "md", "!border-red-pen !text-red-pen")}>
                <Trash2 size={18} strokeWidth={1.5} aria-hidden />
                Hapus permanen
              </button>
            </div>
          ) : (
            <p className="mt-4 text-ink-soft">{deleted ? "Skripsi dan semua turunannya sudah dihapus permanen." : "Belum ada skripsi."}</p>
          )}

          {open && thesis && (
            <div className="fade-in mt-6 flex flex-wrap items-center gap-8 rounded-[6px] border border-red-pen bg-sheet p-7">
              <div aria-hidden className="relative size-[120px] flex-none overflow-hidden">
                <div className="shred absolute left-[30px] top-0 flex gap-1">
                  {[60, 54, 64, 50, 58, 62].map((h, i) => (
                    <span key={i} className="w-2 bg-track" style={{ height: h }} />
                  ))}
                </div>
                <div className="absolute inset-x-2.5 top-14 h-4 rounded-[3px] bg-ink" />
                <div className="absolute inset-x-[18px] bottom-1.5 top-[72px] rounded-b-[6px] border-2 border-t-0 border-ink" />
              </div>
              <div className="flex-[1_1_360px]">
                <p className="serif text-[28px] leading-[1.2]">Semua ikut terhapus: PDF, Peta Rawan, {n} transkrip, dan rapor.</p>
                <label className={`${field} mt-4`}>
                  Ketik HAPUS untuk konfirmasi
                  <input
                    className={`${input} mono tracking-[0.1em]`}
                    value={typed}
                    autoFocus
                    onChange={(e) => setTyped(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && doDelete()}
                    placeholder="HAPUS"
                  />
                </label>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button type="button" onClick={doDelete} disabled={!ok} className={btn("red", "md")}>
                    Hapus selamanya
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setTyped("");
                    }}
                    className={btn("ghost", "md", "border border-rule !text-ink")}
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-8">
          <p className="text-[15px] text-ink-soft">Masuk sebagai {profile.email}</p>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/masuk");
            }}
            className={btn("outline", "md")}
          >
            <LogOut size={18} strokeWidth={1.5} aria-hidden />
            Keluar
          </button>
        </section>

        <section className="flex flex-col gap-3 rounded-[6px] border border-dashed border-pencil p-6">
          <p className="lbl">DATA DEMO · UNTUK PRESENTASI</p>
          <p className="text-[15px] text-ink-soft">Kembalikan data ke kondisi awal sebelum merekam ulang video demo.</p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                resetDemo();
                router.push("/beranda");
              }}
              className={btn("ink", "sm")}
            >
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
              Isi ulang data Dinda (4 sesi)
            </button>
            <button
              type="button"
              onClick={() => {
                emptyDemo();
                router.push("/beranda");
              }}
              className={btn("outline", "sm")}
            >
              Mulai tanpa skripsi
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
