/** Lima pulau (Bab I–V) dan jalur argumen. Koordinat viewBox 1440×820. */

export const ISLANDS = [
  { d: "M100 250 C120 180 250 170 290 230 C330 290 300 380 220 400 C140 420 80 330 100 250Z", c: [195, 295] },
  { d: "M330 470 C350 390 480 380 560 410 C650 445 640 560 590 620 C530 680 400 670 350 610 C310 565 315 520 330 470Z", c: [480, 525] },
  { d: "M640 250 C650 170 760 140 840 170 C910 200 900 300 870 350 C830 410 700 400 660 350 C640 320 635 290 640 250Z", c: [765, 275] },
  { d: "M900 520 C910 450 1010 430 1090 460 C1160 490 1150 580 1110 620 C1060 660 950 650 915 600 C895 570 895 545 900 520Z", c: [1025, 545] },
  { d: "M1150 250 C1160 180 1260 150 1330 190 C1390 225 1380 310 1330 345 C1280 380 1180 360 1160 310 C1150 290 1148 270 1150 250Z", c: [1265, 265] },
] as const;

export const ROUTE = "M195 300 C300 420 360 520 480 525 C600 530 640 290 765 280 C890 270 900 545 1025 545 C1150 545 1150 270 1265 265";

export const PIN_COLOR = { high: "#C8321E", medium: "#B8860B", low: "#8A8D94" } as const;

/** Peta kecil untuk kartu dan layar progres. */
export function MiniMap({
  islandOpacity = [1, 1, 1, 1, 1],
  route = true,
  pins = [],
  grid = false,
  stroke = 4,
}: {
  islandOpacity?: number[];
  route?: boolean;
  pins?: { x: number; y: number; color: string }[];
  grid?: boolean;
  stroke?: number;
}) {
  return (
    <svg viewBox="0 0 1440 820" className="absolute inset-0 h-full w-full" aria-hidden>
      {grid && (
        <>
          <defs>
            <pattern id="mini-grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M80 0H0V80" fill="none" stroke="#DDD5C5" />
            </pattern>
          </defs>
          <rect width="1440" height="820" fill="url(#mini-grid)" />
        </>
      )}
      {ISLANDS.map((isl, i) => (
        <path
          key={i}
          d={isl.d}
          fill="#F7F3EA"
          stroke="#B8B2A5"
          strokeWidth={stroke}
          style={{ opacity: islandOpacity[i], transition: "opacity 500ms var(--ease-pen)" }}
        />
      ))}
      <path className="flow" d={ROUTE} fill="none" stroke="#16181D" strokeWidth={stroke + 2} style={{ opacity: route ? 1 : 0, transition: "opacity 400ms" }} />
      {pins.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="22" fill={p.color} />
      ))}
    </svg>
  );
}
