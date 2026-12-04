/** Lingkaran hitung mundur menuju hari sidang. 45 hari = lingkaran kosong. */
export function CountdownRing({ days, label = "hari lagi", ticks = false, big = 132 }: { days: number; label?: string; ticks?: boolean; big?: number }) {
  const C = 880;
  const offset = Math.round(C * Math.min(1, days / 45));
  return (
    <div className="relative size-[300px] flex-none">
      <svg viewBox="0 0 300 300" width="300" height="300" role="img" aria-label={`Sidang ${days} hari lagi`}>
        <circle cx="150" cy="150" r="140" fill="none" stroke="#D9D2C3" strokeWidth={ticks ? 2 : 1} />
        <circle
          className="draw"
          cx="150"
          cy="150"
          r="140"
          fill="none"
          stroke="#C8321E"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          transform="rotate(-90 150 150)"
          style={{ ["--from" as string]: C }}
        />
        {ticks && (
          <g stroke="#D9D2C3" strokeWidth="2">
            <path d="M150 4v10M150 286v10M4 150h10M286 150h10" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="serif leading-[0.9] tracking-[-0.03em]" style={{ fontSize: big }}>
          {days}
        </span>
        <span className="text-lg text-ink-soft">{label}</span>
      </div>
    </div>
  );
}
