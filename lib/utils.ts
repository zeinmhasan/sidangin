const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function daysUntil(dateStr: string, from = new Date()) {
  const d = new Date(dateStr + "T00:00:00");
  const f = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.max(0, Math.round((d.getTime() - f.getTime()) / 86400000));
}

export function fmtDate(iso: string, withYear = true) {
  const d = new Date(iso);
  return `${d.getDate()} ${BULAN[d.getMonth()]}${withYear ? " " + d.getFullYear() : ""}`;
}

export function fmtClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function fmtShort(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Angka desimal gaya Indonesia: 2.4 → "2,4". */
export function dec(n: number, digits = 1) {
  return n.toFixed(digits).replace(".", ",");
}

export function wordCount(t: string) {
  const s = t.trim();
  return s ? s.split(/\s+/).length : 0;
}
