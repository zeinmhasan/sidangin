import type { Level, Penguji } from "@/lib/config";
import { PENGUJI } from "@/lib/config";

type Props = {
  who: Penguji;
  speaking?: boolean;
  /** Penguji yang sedang tidak aktif: diredupkan. */
  dimmed?: boolean;
  expression?: Level;
  /** Mode teks: mata bergerak membaca jawaban. */
  reading?: boolean;
  /** Condong ke depan saat menyela. */
  lean?: boolean;
  width?: number;
  /** Bernapas pelan (naik-turun). */
  idle?: boolean;
  className?: string;
  decorative?: boolean;
  idleDelay?: string;
};

const BROWS: Record<Penguji, Record<Level, string>> = {
  ketua: {
    friendly: "M74 83 q11 -9 22 -2 M104 81 q11 -7 22 2",
    standard: "M74 84 q11 -6 22 0 M104 84 q11 -6 22 0",
    killer: "M74 80 l22 6 M104 86 l22 -6",
  },
  metodologi: {
    friendly: "M78 88 q9 -5 18 -2 M104 86 q9 -3 18 2",
    standard: "M78 90 l18 -2 M104 88 l18 2",
    killer: "M78 86 l18 7 M104 93 l18 -7",
  },
  substansi: {
    friendly: "M78 86 q10 -8 18 -2 M104 84 q10 -6 18 2",
    standard: "M78 88 q10 -5 18 0 M104 88 q10 -5 18 0",
    killer: "M78 84 l18 6 M104 90 l18 -6",
  },
};

const MOUTH_REST: Record<Penguji, Record<Level, string>> = {
  ketua: { friendly: "M92 132 q8 6 16 0", standard: "M93 133 h14", killer: "M92 136 q8 -6 16 0" },
  metodologi: { friendly: "M90 125 q10 8 20 0", standard: "M91 128 h18", killer: "M90 131 q10 -7 20 0" },
  substansi: { friendly: "M91 127 q9 7 18 0", standard: "M92 128 h16", killer: "M91 131 q9 -6 18 0" },
};

export function ExaminerAvatar({
  who,
  speaking = false,
  dimmed = false,
  expression = "standard",
  reading = false,
  lean = false,
  width = 200,
  idle = true,
  className,
  decorative = false,
  idleDelay,
}: Props) {
  const height = Math.round(width * 1.15);
  const eyesClass = reading ? "read" : "blink";
  const label = decorative ? undefined : `${PENGUJI[who].nama}${speaking ? " sedang bicara" : ""}`;
  const brow = BROWS[who][expression];
  const rest = MOUTH_REST[who][expression];

  return (
    <div
      className={className}
      style={{
        opacity: dimmed ? 0.4 : 1,
        transform: lean ? "scale(1.08) translateY(-8px)" : "none",
        transformOrigin: "50% 100%",
        transition: "opacity 250ms var(--ease-pen), transform 350ms var(--ease-pen)",
      }}
    >
      <svg
        viewBox="0 0 200 230"
        width={width}
        height={height}
        className={idle ? "breathe" : undefined}
        style={idleDelay ? { animationDelay: idleDelay } : undefined}
        role={decorative ? undefined : "img"}
        aria-label={label}
        aria-hidden={decorative || undefined}
      >
        {who === "ketua" && (
          <>
            <path d="M18 230 C22 178 60 160 100 160 C140 160 178 178 182 230 Z" fill="#2E3A4F" />
            <path d="M82 162 L100 198 L118 162 Z" fill="#F3EFE6" />
            <path d="M97 172 L103 172 L106 206 L100 213 L94 206 Z" fill="#5B5F68" />
            <rect x="88" y="130" width="24" height="34" rx="8" fill="#A86F48" />
            <ellipse cx="58" cy="102" rx="7" ry="11" fill="#A86F48" />
            <ellipse cx="142" cy="102" rx="7" ry="11" fill="#A86F48" />
            <ellipse cx="100" cy="98" rx="42" ry="50" fill="#C68B5E" />
            <path d="M58 94 C56 62 74 46 100 46 C126 46 144 62 142 94 C140 78 132 70 122 70 C112 64 88 64 78 70 C68 70 60 78 58 94 Z" fill="#C9CCD1" />
            <path d={brow} stroke="#8A8D94" strokeWidth="3.5" fill="none" strokeLinecap="round" style={{ transition: "d 250ms" }} />
            <g className={eyesClass} transform={reading ? "translate(0 3)" : undefined}>
              <ellipse cx="86" cy="98" rx="4" ry={reading ? 3 : 4.5} fill="#16181D" />
              <ellipse cx="114" cy="98" rx="4" ry={reading ? 3 : 4.5} fill="#16181D" />
            </g>
            <g fill="none" stroke="#16181D" strokeWidth="2">
              <rect x="72" y="88" width="27" height="20" rx="6" />
              <rect x="101" y="88" width="27" height="20" rx="6" />
            </g>
            <path d="M100 102 q-5 13 2 15" stroke="#9A6440" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M84 124 q16 -9 32 0 q-16 5 -32 0Z" fill="#9A9EA8" />
            {speaking ? (
              <ellipse className="talk" cx="100" cy="133" rx="8" ry="2.5" fill="#5A2A1E" />
            ) : (
              <path d={rest} stroke="#5A2A1E" strokeWidth="3" strokeLinecap="round" fill="none" />
            )}
          </>
        )}

        {who === "metodologi" && (
          <>
            <path d="M18 230 C22 180 60 164 100 164 C140 164 178 180 182 230 Z" fill="#1F2B26" />
            <path d="M42 122 C36 60 64 34 100 34 C136 34 164 60 158 122 C160 166 140 186 100 190 C60 186 40 166 42 122Z" fill="#7A4A3A" />
            <ellipse cx="100" cy="104" rx="34" ry="42" fill="#D9A27A" />
            <path d="M64 94 C66 66 82 56 100 56 C118 56 134 66 136 94 C128 76 116 70 100 70 C84 70 72 76 64 94Z" fill="#5E3A2E" />
            <path d={brow} stroke="#3A2A22" strokeWidth="3.5" strokeLinecap="round" fill="none" style={{ transition: "d 250ms" }} />
            <g className={eyesClass} transform={reading ? "translate(0 3)" : undefined}>
              <ellipse cx="88" cy="102" rx="3.6" ry={reading ? 3 : 4} fill="#16181D" />
              <ellipse cx="112" cy="102" rx="3.6" ry={reading ? 3 : 4} fill="#16181D" />
            </g>
            <g fill="none" stroke="#16181D" strokeWidth="1.8">
              <rect x="76" y="95" width="24" height="15" rx="2" />
              <rect x="100" y="95" width="24" height="15" rx="2" />
            </g>
            <path d="M100 106 q-4 11 2 13" stroke="#B07A52" strokeWidth="2" fill="none" strokeLinecap="round" />
            {speaking ? (
              <ellipse className="talk" cx="100" cy="128" rx="7" ry="2.4" fill="#9A3A2E" />
            ) : (
              <path d={rest} stroke="#9A3A2E" strokeWidth="3" strokeLinecap="round" fill="none" />
            )}
          </>
        )}

        {who === "substansi" && (
          <>
            <path d="M18 230 C22 178 60 160 100 160 C140 160 178 178 182 230 Z" fill="#8A6A3F" />
            <path d="M84 160 L100 190 L116 160 Z" fill="#E9E3D6" />
            <rect x="88" y="128" width="24" height="34" rx="8" fill="#93603E" />
            <ellipse cx="60" cy="102" rx="7" ry="11" fill="#93603E" />
            <ellipse cx="140" cy="102" rx="7" ry="11" fill="#93603E" />
            <ellipse cx="100" cy="100" rx="40" ry="48" fill="#A86F48" />
            <g fill="#1E1A17">
              <circle cx="70" cy="70" r="14" />
              <circle cx="88" cy="56" r="15" />
              <circle cx="110" cy="54" r="15" />
              <circle cx="130" cy="66" r="14" />
              <circle cx="62" cy="88" r="9" />
              <circle cx="139" cy="86" r="9" />
            </g>
            <path d="M62 108 C64 140 80 150 100 150 C120 150 136 140 138 108 C134 128 120 136 100 136 C80 136 66 128 62 108Z" fill="#2B2420" />
            <path d={brow} stroke="#1E1A17" strokeWidth="3.5" fill="none" strokeLinecap="round" style={{ transition: "d 250ms" }} />
            <g className={eyesClass} transform={reading ? "translate(0 3)" : undefined}>
              <ellipse cx="87" cy="100" rx="4" ry={reading ? 3 : 4.5} fill="#16181D" />
              <ellipse cx="113" cy="100" rx="4" ry={reading ? 3 : 4.5} fill="#16181D" />
            </g>
            <path d="M100 104 q-5 12 2 14" stroke="#7E5033" strokeWidth="2" fill="none" strokeLinecap="round" />
            {speaking ? (
              <ellipse className="talk" cx="100" cy="128" rx="8" ry="2.5" fill="#5A2A1E" />
            ) : (
              <path d={rest} stroke="#5A2A1E" strokeWidth="3" strokeLinecap="round" fill="none" />
            )}
          </>
        )}
      </svg>
    </div>
  );
}

/** Meja sidang di bawah avatar. */
export function Desk({ className = "", height = 14 }: { className?: string; height?: number }) {
  return <div aria-hidden className={`bg-desk border-t-2 border-edge ${className}`} style={{ height }} />;
}
