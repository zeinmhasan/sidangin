"use client";

import Link from "next/link";
import { useState } from "react";
import { AppHeader, Gate, btn } from "@/components/ui";
import { LEVELS } from "@/lib/config";
import type { Session } from "@/lib/data/types";
import { closedSessions, useDB } from "@/lib/store";
import { fmtDate } from "@/lib/utils";

export default function RiwayatPage() {
  return (
    <Gate>
      <Riwayat />
    </Gate>
  );
}

const W = 640;
const H = 240;
const X0 = 70;
const X1 = 610;
const Y_TOP = 30;
const Y_BOT = 200;

function xs(n: number) {
  return Array.from({ length: n }, (_, i) => (n === 1 ? (X0 + X1) / 2 : X0 + (i * (X1 - X0)) / (n - 1)));
}

function Riwayat() {
  const { sessions } = useDB();
  const closed = closedSessions(sessions);
  const [hover, setHover] = useState<{ chart: "skor" | "tegang"; i: number } | null>(null);

  if (closed.length === 0) {
    return (
      <div className="min-h-screen bg-paper text-ink">
        <AppHeader />
        <main className="mx-auto max-w-[720px] px-6 pt-16 text-center">
          <p className="serif text-4xl">Belum ada sesi.</p>
          <Link href="/skripsi/unggah" className={btn("red", "md", "mt-6")}>
            Mulai sidang pertama
          </Link>
        </main>
      </div>
    );
  }

  const first = closed[0];
  const last = closed.at(-1)!;
  const dScore = last.report!.total - first.report!.total;
  const dTension = (last.tensionAfter ?? last.tensionBefore) - first.tensionBefore;
  const view = closed.slice(-10);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppHeader />
      <main className="mx-auto box-border max-w-[1120px] px-5 pb-20 pt-14 sm:px-10">
        <p className="mono text-xs tracking-[0.1em] text-ink-soft">
          {closed.length} SESI · {fmtDate(first.createdAt, false).toUpperCase()} – {fmtDate(last.createdAt).toUpperCase()}
        </p>
        <div className="mt-3 flex flex-wrap gap-14">
          <p>
            <span className="serif text-[96px] leading-none">
              {dScore >= 0 ? "+" : "−"}
              {Math.abs(dScore)}
            </span>{" "}
            <span className="text-ink-soft">skor</span>
          </p>
          <p>
            <span className="serif text-[96px] leading-none text-red-pen">
              {dTension > 0 ? "+" : dTension < 0 ? "−" : ""}
              {Math.abs(dTension)}
            </span>{" "}
            <span className="text-ink-soft">tegang</span>
          </p>
        </div>

        {closed.length === 1 ? (
          <OnePoint session={first} />
        ) : (
          <div className="mt-10 flex flex-wrap gap-12">
            <ScoreChart sessions={view} hover={hover?.chart === "skor" ? hover.i : null} setHover={(i) => setHover(i === null ? null : { chart: "skor", i })} />
            <TensionChart sessions={view} hover={hover?.chart === "tegang" ? hover.i : null} setHover={(i) => setHover(i === null ? null : { chart: "tegang", i })} />
          </div>
        )}

        <h2 className="serif mt-14 text-[32px]">Semua sesi</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-[15px]">
            <thead>
              <tr className="mono text-xs tracking-[0.06em] text-ink-soft">
                {["TANGGAL", "TIPE", "TINGKAT", "SKOR", "TEGANG", ""].map((h) => (
                  <th key={h} className="border-b border-rule px-2 py-3 text-left font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...closed].reverse().map((s) => {
                const i = closed.indexOf(s);
                const d = i > 0 ? s.report!.total - closed[i - 1].report!.total : null;
                const href = s.type === "focus" && s.focus ? `/sidang/${s.id.split("-f")[0]}/latihan/rapor?f=${s.id}` : `/sidang/${s.id}/rapor`;
                return (
                  <tr key={s.id}>
                    <td className="mono border-b border-rule px-2 py-3">{fmtDate(s.createdAt)}</td>
                    <td className="border-b border-rule px-2 py-3">{s.type === "full" ? "Sidang penuh" : "Latihan fokus"}</td>
                    <td className="border-b border-rule px-2 py-3">{LEVELS[s.level].label}</td>
                    <td className="mono border-b border-rule px-2 py-3">
                      {s.report!.total}{" "}
                      {d !== null && d !== 0 && (
                        <span className={d > 0 ? "text-pass" : "text-red-pen"}>
                          {d > 0 ? "+" : "−"}
                          {Math.abs(d)}
                        </span>
                      )}
                    </td>
                    <td className="mono border-b border-rule px-2 py-3">
                      {s.tensionBefore} → {s.tensionAfter ?? "—"}
                    </td>
                    <td className="border-b border-rule px-2 py-3">
                      <Link href={href} className="hover:text-red-pen">
                        Rapor
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

/* ---------- Grafik ---------- */

function Tip({ x, y, lines }: { x: number; y: number; lines: string[] }) {
  const w = Math.max(...lines.map((l) => l.length)) * 7.4 + 20;
  const h = lines.length * 18 + 12;
  const tx = Math.min(W - w - 4, Math.max(4, x - w / 2));
  const ty = y - h - 14 < 0 ? y + 14 : y - h - 14;
  return (
    <g pointerEvents="none">
      <rect x={tx} y={ty} width={w} height={h} rx="4" fill="#16181D" />
      {lines.map((l, i) => (
        <text key={i} x={tx + 10} y={ty + 20 + i * 18} style={{ font: "12px var(--font-mono)" }} fill="#F3EFE6">
          {l}
        </text>
      ))}
    </g>
  );
}

function HitAreas({ x, setHover }: { x: number[]; setHover: (i: number | null) => void }) {
  const step = x.length > 1 ? x[1] - x[0] : X1 - X0;
  return (
    <g onMouseLeave={() => setHover(null)}>
      {x.map((cx, i) => (
        <rect key={i} x={cx - step / 2} y={0} width={step} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
      ))}
    </g>
  );
}

function axisDates(sessions: Session[], x: number[]) {
  const show = sessions.length <= 5 ? sessions.map((_, i) => i) : [0, Math.floor((sessions.length - 1) / 2), sessions.length - 1];
  return show.map((i) => (
    <text key={i} className="ax" x={x[i]} y={228} textAnchor={i === sessions.length - 1 ? "end" : "middle"}>
      {fmtDate(sessions[i].createdAt, false)}
    </text>
  ));
}

function ScoreChart({ sessions, hover, setHover }: { sessions: Session[]; hover: number | null; setHover: (i: number | null) => void }) {
  const scores = sessions.map((s) => s.report!.total);
  const lo = Math.floor((Math.min(...scores) - 8) / 5) * 5;
  const hi = Math.ceil((Math.max(...scores) + 4) / 5) * 5;
  const y = (v: number) => Y_BOT - ((v - lo) / (hi - lo)) * (Y_BOT - Y_TOP);
  const x = xs(sessions.length);
  const pts = scores.map((v, i) => `${x[i]},${y(v)}`).join(" ");
  const mid = Math.round((lo + hi) / 2);
  const killerAt = sessions.findIndex((s) => s.level === "killer");
  const lastI = scores.length - 1;

  return (
    <figure className="m-0 min-w-0 flex-[1_1_440px]">
      <figcaption className="font-medium">Skor total per sesi</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img" aria-label={`Skor total: ${scores.join(", ")}`}>
        <line x1="40" y1={Y_BOT} x2="620" y2={Y_BOT} stroke="#D9D2C3" />
        <line x1="40" y1={y(mid)} x2="620" y2={y(mid)} stroke="#D9D2C3" strokeDasharray="2 4" />
        <line x1="40" y1={Y_TOP} x2="620" y2={Y_TOP} stroke="#D9D2C3" strokeDasharray="2 4" />
        <text className="ax" x="0" y={Y_BOT + 4}>{lo}</text>
        <text className="ax" x="0" y={y(mid) + 4}>{mid}</text>
        <text className="ax" x="0" y={Y_TOP + 4}>{hi}</text>
        {hover !== null && <line x1={x[hover]} y1={Y_TOP} x2={x[hover]} y2={Y_BOT} stroke="#B8B2A5" strokeDasharray="2 3" />}
        <polyline className="draw-line" points={pts} fill="none" stroke="#16181D" strokeWidth="2" strokeLinejoin="round" />
        {scores.map((v, i) => (
          <circle key={i} cx={x[i]} cy={y(v)} r={i === lastI ? 6 : 5} fill={i === lastI ? "#C8321E" : "#16181D"} stroke="#F3EFE6" strokeWidth="2" />
        ))}
        <text x={x[0]} y={y(scores[0]) + 25} textAnchor="middle" style={{ font: "500 14px var(--font-mono)" }} fill="#16181D">
          {scores[0]}
        </text>
        <text x={x[lastI] - 14} y={y(scores[lastI]) - 9} textAnchor="end" style={{ font: "500 14px var(--font-mono)" }} fill="#16181D">
          {scores[lastI]}
        </text>
        {killerAt > 0 && killerAt < lastI && (
          <>
            <path d={`M${x[killerAt]} ${y(scores[killerAt]) - 10} L${x[killerAt]} ${y(scores[killerAt]) - 36}`} stroke="#C8321E" strokeWidth="1" />
            <text className="ann fade-late" x={x[killerAt]} y={y(scores[killerAt]) - 42} textAnchor="middle">
              mulai tingkat Killer
            </text>
          </>
        )}
        {axisDates(sessions, x)}
        <HitAreas x={x} setHover={setHover} />
        {hover !== null && (
          <Tip
            x={x[hover]}
            y={y(scores[hover])}
            lines={[`${fmtDate(sessions[hover].createdAt, false)} · ${sessions[hover].type === "full" ? "penuh" : "fokus"}`, `skor ${scores[hover]}`]}
          />
        )}
      </svg>
    </figure>
  );
}

function TensionChart({ sessions, hover, setHover }: { sessions: Session[]; hover: number | null; setHover: (i: number | null) => void }) {
  const y = (v: number) => Y_BOT - ((v - 1) / 9) * (Y_BOT - Y_TOP);
  const x = xs(sessions.length);
  const before = sessions.map((s) => s.tensionBefore);
  const after = sessions.map((s) => s.tensionAfter ?? s.tensionBefore);
  const pb = before.map((v, i) => `${x[i]},${y(v)}`);
  const pa = after.map((v, i) => `${x[i]},${y(v)}`);
  const gapFirst = before[0] - after[0];
  const lastI = sessions.length - 1;
  const gapLast = before[lastI] - after[lastI];

  return (
    <figure className="m-0 min-w-0 flex-[1_1_440px]">
      <figcaption className="flex flex-wrap items-center gap-5">
        <span className="font-medium">Ketegangan (1–10)</span>
        <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-soft">
          <svg width="20" height="4" aria-hidden>
            <line x1="0" y1="2" x2="20" y2="2" stroke="#C8321E" strokeWidth="2" strokeDasharray="4 3" />
          </svg>
          sebelum sesi
        </span>
        <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-soft">
          <svg width="20" height="4" aria-hidden>
            <line x1="0" y1="2" x2="20" y2="2" stroke="#16181D" strokeWidth="2" />
          </svg>
          sesudah sesi
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img" aria-label={`Ketegangan sebelum: ${before.join(", ")}. Sesudah: ${after.join(", ")}`}>
        <line x1="40" y1={Y_BOT} x2="620" y2={Y_BOT} stroke="#D9D2C3" />
        <line x1="40" y1={y(6)} x2="620" y2={y(6)} stroke="#D9D2C3" strokeDasharray="2 4" />
        <line x1="40" y1={Y_TOP} x2="620" y2={Y_TOP} stroke="#D9D2C3" strokeDasharray="2 4" />
        <text className="ax" x="0" y={Y_BOT + 4}>1</text>
        <text className="ax" x="0" y={y(6) + 4}>6</text>
        <text className="ax" x="0" y={Y_TOP + 4}>10</text>
        <polygon points={[...pb, ...[...pa].reverse()].join(" ")} fill="rgb(200 50 30 / 0.06)" />
        {hover !== null && <line x1={x[hover]} y1={Y_TOP} x2={x[hover]} y2={Y_BOT} stroke="#B8B2A5" strokeDasharray="2 3" />}
        <polyline className="fade-late" points={pb.join(" ")} fill="none" stroke="#C8321E" strokeWidth="2" strokeDasharray="6 4" />
        <polyline className="draw-line" points={pa.join(" ")} fill="none" stroke="#16181D" strokeWidth="2" />
        {before.map((v, i) => (
          <circle key={`b${i}`} cx={x[i]} cy={y(v)} r="4.5" fill="#C8321E" stroke="#F3EFE6" strokeWidth="2" />
        ))}
        {after.map((v, i) => (
          <circle key={`a${i}`} cx={x[i]} cy={y(v)} r="4.5" fill="#16181D" stroke="#F3EFE6" strokeWidth="2" />
        ))}
        {gapLast > gapFirst && (
          <text className="ann fade-late" x={x[lastI] - 10} y={(y(before[lastI]) + y(after[lastI])) / 2 + 4} textAnchor="end">
            selisih makin lebar
          </text>
        )}
        {axisDates(sessions, x)}
        <HitAreas x={x} setHover={setHover} />
        {hover !== null && (
          <Tip x={x[hover]} y={y(before[hover])} lines={[fmtDate(sessions[hover].createdAt, false), `sebelum ${before[hover]}`, `sesudah ${after[hover]}`]} />
        )}
      </svg>
    </figure>
  );
}

function OnePoint({ session }: { session: Session }) {
  return (
    <div className="mt-10 flex max-w-[520px] flex-col gap-4 rounded-[6px] border border-rule p-7">
      <svg viewBox="0 0 320 140" width="100%" height="140" aria-label={`Satu sesi, skor ${session.report!.total}`} role="img">
        <line x1="0" y1="120" x2="320" y2="120" stroke="#D9D2C3" />
        <line className="dash" x1="60" y1="70" x2="300" y2="40" stroke="#B8B2A5" strokeWidth="2" />
        <circle cx="60" cy="70" r="7" fill="#16181D" />
        <text x="60" y="52" textAnchor="middle" style={{ font: "500 14px var(--font-mono)" }} fill="#16181D">
          {session.report!.total}
        </text>
        <circle cx="300" cy="40" r="7" fill="none" stroke="#B8B2A5" strokeWidth="2" />
        <text x="300" y="24" textAnchor="end" style={{ font: "italic 15px var(--font-serif)" }} fill="#C8321E">
          sesi berikutnya?
        </text>
      </svg>
      <p className="serif text-[28px] leading-[1.15]">Satu titik belum jadi garis.</p>
      <Link href="/skripsi/unggah" className={btn("red", "sm", "self-start")}>
        Sidang lagi
      </Link>
    </div>
  );
}
