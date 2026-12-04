"use client";

import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Gate, btn } from "@/components/ui";
import { closedSessions, useDB } from "@/lib/store";
import { daysUntil } from "@/lib/utils";

export default function SiapPage() {
  return (
    <Gate>
      <Siap />
    </Gate>
  );
}

const CONFETTI = [
  ["8%", "#C8321E", "7s", "0s"],
  ["18%", "#16181D", "9s", "-3s"],
  ["30%", "#F2D65C", "8s", "-5s"],
  ["60%", "#2F6B4F", "10s", "-4s"],
  ["72%", "#C8321E", "8.5s", "-2s"],
  ["84%", "#16181D", "7.5s", "-6s"],
  ["93%", "#F2D65C", "9.5s", "-1s"],
];

/** Pengingat seminggu lagi sebagai file kalender (.ics). */
function downloadReminder(appName: string) {
  const d = new Date(Date.now() + 7 * 86400000);
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sidangin//ID",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@sidangin`,
    `DTSTART;VALUE=DATE:${ymd}`,
    `SUMMARY:${appName}: satu sesi latihan singkat`,
    "DESCRIPTION:Latihan fokus 5 menit sebelum sidang asli.",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "latihan-sidang.ics";
  a.click();
}

function Siap() {
  const { profile, sessions } = useDB();
  const closed = closedSessions(sessions);
  const first = closed[0];
  const last = closed.at(-1);
  const days = daysUntil(profile.defenseDate);

  return (
    <div className="relative box-border flex min-h-screen items-center justify-center overflow-hidden bg-sand px-6 py-12 text-ink">
      <div aria-hidden>
        {CONFETTI.map(([l, c, d, delay]) => (
          <span key={l} className="fall" style={{ left: l, background: c, animationDuration: d, animationDelay: delay }} />
        ))}
      </div>
      <article className="sheet-rise relative box-border w-full max-w-[720px] rounded-[4px] border border-rule bg-sheet px-8 pb-12 pt-14 text-center sm:px-16">
        <p className="mono text-xs tracking-[0.14em] text-ink-soft">BERITA ACARA SIDANG LATIHAN</p>
        <h1 className="serif mt-4 text-[56px] leading-none sm:text-[76px]">Kamu siap, {profile.nickname}.</h1>
        <div className="mt-9 grid grid-cols-3 border-y border-rule">
          <div className="py-[18px]">
            <p className="serif text-[44px] leading-none">{closed.length}</p>
            <p className="mt-1 text-[13px] text-ink-soft">sesi latihan</p>
          </div>
          <div className="border-l border-rule py-[18px]">
            <p className="serif text-[36px] leading-none sm:text-[44px]">
              {first?.report?.total ?? "—"}
              <span className="text-pencil"> → </span>
              {last?.report?.total ?? "—"}
            </p>
            <p className="mt-1 text-[13px] text-ink-soft">skor</p>
          </div>
          <div className="border-l border-rule py-[18px]">
            <p className="serif text-[36px] leading-none text-red-pen sm:text-[44px]">
              {first?.tensionBefore ?? "—"}
              <span className="text-pencil"> → </span>
              {last?.tensionAfter ?? "—"}
            </p>
            <p className="mt-1 text-[13px] text-ink-soft">rasa tegang</p>
          </div>
        </div>
        <div className="mt-9 grid grid-cols-3 gap-4">
          {[
            ["KETUA SIDANG", "M10 35 C30 5 40 45 60 25 S90 10 100 30 S130 40 150 15", "300ms"],
            ["PENGUJI METODOLOGI", "M15 30 C25 10 45 10 50 30 C55 45 70 15 85 25 C100 35 110 10 145 28", "600ms"],
            ["PENGUJI SUBSTANSI", "M12 20 C40 40 50 5 70 28 C85 42 95 12 115 22 C130 30 140 20 150 25", "900ms"],
          ].map(([who, d, delay]) => (
            <div key={who}>
              <svg viewBox="0 0 160 50" width="100%" height="50" aria-hidden>
                <path className="sign" style={{ animationDelay: delay }} d={d} fill="none" stroke="#16181D" strokeWidth="2" />
              </svg>
              <p className="mono mt-1 border-t border-pencil pt-1.5 text-[10px] tracking-[0.08em] text-ink-soft sm:text-[11px]">{who}</p>
            </div>
          ))}
        </div>
        <span className="stamp-big serif absolute right-9 top-[120px] rounded-[6px] border-4 border-double border-red-pen px-[18px] py-2 text-[30px] tracking-[0.04em] text-red-pen max-sm:hidden">
          SIAP SIDANG
        </span>
        <p className="mt-9 text-[17px]">
          Sidang aslimu <strong>{days} hari lagi</strong>. Satu sesi singkat seminggu sekali sudah cukup.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/beranda" className={btn("ink", "md")}>
            Kembali ke Beranda
          </Link>
          <button type="button" onClick={() => downloadReminder("Sidangin")} className={btn("outline", "md")}>
            <CalendarDays size={18} strokeWidth={1.5} aria-hidden />
            Ingatkan seminggu lagi
          </button>
        </div>
      </article>
    </div>
  );
}
