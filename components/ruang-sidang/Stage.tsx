"use client";

import { ExaminerAvatar } from "@/components/ExaminerAvatar";
import { PENGUJI, type Level, type Penguji } from "@/lib/config";
import { cx } from "@/lib/utils";

const ORDER: Penguji[] = ["ketua", "metodologi", "substansi"];

export const SPOT: Record<Penguji | "student" | "none", string> = {
  ketua: "17% 30%",
  metodologi: "50% 30%",
  substansi: "83% 30%",
  student: "50% 88%",
  none: "50% 30%",
};

/** Tiga penguji di balik meja sidang dengan papan nama. */
export function Panel({
  active,
  talking,
  lean,
  level,
  dimActive = false,
  reading = false,
  compact = false,
}: {
  active: Penguji | null;
  talking: boolean;
  lean: boolean;
  level: Level;
  /** Penguji aktif sedang menunggu jawaban (sedikit redup). */
  dimActive?: boolean;
  reading?: boolean;
  compact?: boolean;
}) {
  const w = compact ? 150 : 200;
  return (
    <section className={cx("relative mx-auto w-full px-6", compact ? "max-w-[900px]" : "mt-2 max-w-[1120px]")}>
      <div className={cx("grid grid-cols-3 items-end", !compact && "h-[250px]")}>
        {ORDER.map((p) => {
          const on = p === active;
          return (
            <div key={p} className="relative flex justify-center" style={{ opacity: on ? (dimActive ? 0.85 : 1) : 0.4, transition: "opacity 250ms var(--ease-pen)" }}>
              {on && talking && (
                <span
                  aria-hidden
                  className="ring absolute left-1/2 top-[18px] rounded-full border-2 border-paper"
                  style={{ width: w * 0.85, height: w * 0.85, marginLeft: -(w * 0.85) / 2 }}
                />
              )}
              <ExaminerAvatar
                who={p}
                speaking={on && talking}
                lean={on && lean}
                reading={on && reading}
                expression={level}
                width={on && compact ? 170 : w}
                idleDelay={p === "substansi" ? "-1.8s" : p === "metodologi" ? "-1.2s" : undefined}
              />
            </div>
          );
        })}
      </div>
      <div
        className={cx("grid grid-cols-3 items-center justify-items-center rounded-[2px] border-t-2 border-edge bg-desk", compact ? "h-11" : "h-16")}
      >
        {ORDER.map((p) => {
          const on = p === active;
          return (
            <span
              key={p}
              className={cx(
                "serif rounded-[2px] border border-edge transition-colors duration-200 max-sm:text-sm",
                compact ? "px-3.5 py-0.5 text-[17px]" : "px-[18px] py-1 text-xl",
                on ? "bg-paper text-ink" : "bg-transparent text-ash",
              )}
            >
              {PENGUJI[p].nama}
            </span>
          );
        })}
      </div>
    </section>
  );
}

/** Gelombang suara mahasiswa. */
export function Bars({ values, live, cut }: { values: number[]; live: boolean; cut: boolean }) {
  return (
    <div aria-hidden className="flex h-12 items-center gap-[3px]">
      {values.map((v, i) => (
        <span
          key={i}
          className="w-[3px] rounded-[2px] transition-[height] duration-75"
          style={{ height: Math.max(4, live ? 4 + v * 44 : 4), background: cut ? "#5B5F68" : "#F3EFE6" }}
        />
      ))}
    </div>
  );
}

export function Thinking({ who }: { who: Penguji | null }) {
  return (
    <div className="fade-in flex flex-col items-center gap-3.5">
      <div className="flex gap-2" aria-label="Memuat">
        {[0, 150, 300].map((d) => (
          <span key={d} className="dot-load size-2.5 rounded-full bg-paper" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
      <p className="serif text-2xl text-fog">{who ? `${PENGUJI[who].nama} sedang menimbang…` : "Penguji sedang menimbang…"}</p>
    </div>
  );
}
