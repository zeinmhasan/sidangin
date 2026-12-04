import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import foto from "./data/foto.json";
import { FPS, wordAt, type Narasi, type Scene } from "./timeline";
import { C, LogoMark, MONO, Mono, Rise, SANS, SERIF, StepChip, clamp01, lerp, useIn, useSec } from "./ui";

type P = { sc: Scene; N: Narasi };
const fr = (s: number) => Math.round(s * FPS);
const voAt = (sc: Scene) => Object.fromEntries(sc.vo.map((v) => [v.id, v.at])) as Record<string, number>;
const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/** Tampil antara detik a dan b (relatif adegan), dengan pudar masuk/keluar. */
function Between({ a, b, children, fade = 0.25, style }: { a: number; b: number; children: ReactNode; fade?: number; style?: CSSProperties }) {
  const t = useSec();
  if (t < a - 0.01 || t > b + fade) return null;
  const o = clamp01((t - a) / fade) * clamp01((b + fade - t) / fade);
  return <div style={{ position: "absolute", inset: 0, opacity: o, ...style }}>{children}</div>;
}

/* =====================================================================
 * Babak 1 · masalah lewat footage
 * ===================================================================*/
export function hookTimes(sc: Scene, N: Narasi) {
  const at = voAt(sc);
  const w = (id: string, word: string, nth = 0) => at[id] + wordAt(N, id, word, nth);
  const black = at.h4 + N.h4.durasi + 0.15;
  return { at, w, black };
}

function Footage({ src, from, len }: { src: string; from: number; len: number }) {
  const f = useCurrentFrame();
  const k = clamp01(f / (len * FPS));
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(`footage/${src}.mp4`)}
        startFrom={fr(from)}
        muted
        style={{ ...fill, objectFit: "cover", filter: "saturate(0.5) contrast(1.08) brightness(0.72) sepia(0.2)", transform: `scale(${1.03 + 0.05 * k})` }}
      />
    </AbsoluteFill>
  );
}

const shadow = "0 4px 30px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.4)";

export function Hook({ sc, N }: P) {
  const t = useSec();
  const { at, w, black } = hookTimes(sc, N);
  const shots = [
    { src: "01-jam-dinding", a: 0, b: w("h1", "tapi"), from: 0 },
    { src: "02-begadang", a: w("h1", "tapi"), b: at.h2, from: 1 },
    { src: "03b-lembar-ujian", a: at.h2, b: w("h2", "dosen"), from: 4 },
    { src: "04-dua-penguji", a: w("h2", "dosen"), b: at.h3, from: 0 },
    { src: "05b-stres-perpustakaan", a: at.h3, b: at.h4, from: 2 },
    { src: "06-menutup-wajah", a: at.h4, b: black, from: 3 },
  ];
  const cut = w("h2", "memotong");
  const cards = [
    { t: w("h3", "dosen"), no: "01", txt: "Dosen tidak sempat" },
    { t: w("h3", "teman"), no: "02", txt: "Teman terlalu sopan" },
    { t: w("h3", "chatbot"), no: "03", txt: "Chatbot cuma teks" },
  ];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {shots.map((s) => (
        <Sequence key={s.src} from={fr(s.a)} durationInFrames={Math.max(1, fr(s.b) - fr(s.a))}>
          <Footage src={s.src} from={s.from} len={s.b - s.a} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(22,24,29,0) 30%, rgba(22,24,29,0.75) 100%)" }} />
      <AbsoluteFill style={{ background: C.ink, opacity: 0.42 * clamp01((t - w("h2", "dosen")) / 0.3) * clamp01((at.h4 - t) / 0.3) }} />

      {/* 30 menit */}
      <Between a={w("h1", "tiga")} b={w("h1", "tapi") - 0.1}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: C.paper, textShadow: shadow }}>
          <Rise at={w("h1", "tiga")}>
            <Mono style={{ textAlign: "center", color: C.fog, fontSize: 22, marginBottom: 10 }}>Sidang skripsi</Mono>
          </Rise>
          <Rise at={w("h1", "tiga") + 0.08}>
            <div style={{ fontFamily: SERIF, fontSize: 230, lineHeight: 1 }}>30 menit</div>
          </Rise>
        </AbsoluteFill>
      </Between>
      {/* bertahun-tahun */}
      <Between a={w("h1", "bertahun")} b={at.h2 - 0.1}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: C.paper, textShadow: shadow }}>
          <Rise at={w("h1", "bertahun")}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 200, lineHeight: 1 }}>bertahun-tahun.</div>
          </Rise>
        </AbsoluteFill>
      </Between>
      {/* dipotong di tengah jawaban */}
      <Between a={w("h2", "dosen")} b={at.h3 - 0.15}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: C.paper, textShadow: shadow }}>
          <Rise at={w("h2", "dosen")}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 76, color: C.fog }}>“Eee… jadi waktu itu, saya ikut saran…”</div>
          </Rise>
          <CutLine at={cut} width={1300} />
        </AbsoluteFill>
      </Between>
      {/* tiga kartu masalah */}
      <Between a={at.h3} b={at.h4 - 0.15}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 190, color: C.paper, textShadow: shadow }}>
          <Rise at={at.h3 + 0.1}>
            <div style={{ fontFamily: SERIF, fontSize: 96, textAlign: "center" }}>Tempat latihan yang mirip aslinya?</div>
          </Rise>
          <div style={{ display: "flex", gap: 34, marginTop: 70 }}>
            {cards.map((c, i) => (
              <Rise key={c.no} at={c.t} dy={60}>
                <div style={{ width: 440, padding: "28px 30px 30px", background: C.sheet, color: C.ink, textShadow: "none", borderRadius: 8, transform: `rotate(${[-1.4, 0.8, -0.6][i]}deg)`, boxShadow: "0 24px 60px rgba(0,0,0,0.35)" }}>
                  <div style={{ fontFamily: MONO, fontSize: 18, color: C.red }}>{c.no}</div>
                  <div style={{ fontFamily: SERIF, fontSize: 52, marginTop: 6, lineHeight: 1.05 }}>{c.txt}</div>
                </div>
              </Rise>
            ))}
          </div>
        </AbsoluteFill>
      </Between>
      {/* hitam: dipotong. */}
      {t >= black && (
        <AbsoluteFill style={{ background: C.ink, alignItems: "center", justifyContent: "center" }}>
          <Dipotong at={black} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}

function CutLine({ at, width }: { at: number; width: number }) {
  const t = useSec();
  const k = clamp01((t - at) / 0.32);
  const chip = useIn(at + 0.28);
  if (t < at) return null;
  return (
    <div style={{ position: "relative", width, height: 60, marginTop: 34 }}>
      <div style={{ position: "absolute", left: 0, top: 28, height: 5, width: width * 0.86 * k, background: C.red, boxShadow: "0 0 24px rgba(200,50,30,0.6)" }} />
      <div style={{ position: "absolute", right: 0, top: 8, opacity: chip, transform: `scale(${lerp(chip, 1.3, 1)})`, fontFamily: MONO, fontSize: 26, background: C.red, color: C.paper, padding: "8px 14px", letterSpacing: "0.1em" }}>
        DIPOTONG
      </div>
    </div>
  );
}

function Dipotong({ at }: { at: number }) {
  const t = useSec();
  const v = useIn(at + 0.12, { damping: 12 });
  const line = clamp01((t - at) / 0.22);
  const shake = t - at < 0.35 ? Math.sin((t - at) * 90) * (1 - (t - at) / 0.35) * 8 : 0;
  return (
    <div style={{ position: "relative", textAlign: "center" }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 280, color: C.redSoft, lineHeight: 1, opacity: v, transform: `translateX(${shake}px) scale(${lerp(v, 1.25, 1)})` }}>dipotong.</div>
      <div style={{ position: "absolute", left: -120, right: -120, top: "54%", height: 6, background: C.red, transformOrigin: "left", transform: `scaleX(${line})`, opacity: 1 - clamp01((t - at - 0.6) / 0.4) }} />
    </div>
  );
}

/* =====================================================================
 * Perkenalan tim
 * ===================================================================*/
const TIM = [
  { k: "ahsani", nama: "M. Ahsani Rahman", peran: "Ketua Tim", ini: "MA" },
  { k: "zein", nama: "Zein Muhammad Hasan", peran: "Backend Developer", ini: "ZH" },
  { k: "khosyi", nama: "M. Khosyi Syehab", peran: "Frontend Developer", ini: "KS" },
  { k: "keilada", nama: "Keilada Kaylie Arunee", peran: "UI/UX Designer", ini: "KA" },
];

function Avatar({ m, size, ring, dark }: { m: (typeof TIM)[number]; size: number; ring?: boolean; dark?: boolean }) {
  const src = (foto as Record<string, string>)[m.k];
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", overflow: "hidden", background: dark ? C.slate : C.ink, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: ring ? `0 0 0 5px ${C.paper}, 0 0 0 9px ${C.red}` : dark ? `0 0 0 1.5px ${C.edge}` : undefined }}>
      {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.05)" }} /> : <span style={{ fontFamily: SERIF, fontSize: size * 0.44, color: C.paper }}>{m.ini}</span>}
    </div>
  );
}

export function Tim({ sc }: P) {
  const t = useSec();
  const up = useIn(2.0, { damping: 20 });
  return (
    <AbsoluteFill style={{ background: C.paper, color: C.ink }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: lerp(up, 380, 120), textAlign: "center" }}>
        <Rise at={0.15}>
          <Mono style={{ color: C.red, fontSize: 22 }}>Tim</Mono>
        </Rise>
        <Rise at={0.3}>
          <div style={{ fontFamily: SERIF, fontSize: lerp(up, 170, 120), lineHeight: 1.05 }}>Mama Papa Bangga</div>
        </Rise>
        <Rise at={0.7}>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.inkSoft, marginTop: 10 }}>Institut Teknologi Sepuluh Nopember</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 450, display: "flex", justifyContent: "center", gap: 32 }}>
        {TIM.map((m, i) => (
          <Rise key={m.k} at={2.25 + i * 0.22} dy={70}>
            <div style={{ width: 360, height: 400, background: C.sheet, border: `1px solid ${C.rule}`, borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 44, boxShadow: "0 18px 40px rgba(22,24,29,0.08)" }}>
              <Avatar m={m} size={170} ring={i === 0} />
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, marginTop: 34, textAlign: "center", padding: "0 12px", whiteSpace: "nowrap" }}>{m.nama}</div>
              <Mono style={{ fontSize: 16, color: i === 0 ? C.red : C.inkSoft, marginTop: 10 }}>{m.peran}</Mono>
            </div>
          </Rise>
        ))}
      </div>
      <div style={{ position: "absolute", right: 56, bottom: 48, opacity: clamp01((t - 2.8) / 0.5) }}>
        <LogoMark size={40} />
      </div>
    </AbsoluteFill>
  );
}

/* =====================================================================
 * Klip rekaman layar
 * ===================================================================*/
/** Jendela aplikasi melayang, supaya takarir tidak menutupi antarmuka. */
const WIN = { scale: 0.84, top: 30 };
function Window({ children }: { children: ReactNode }) {
  const w = 1920 * WIN.scale;
  const h = 1080 * WIN.scale;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${C.night} 0%, ${C.ink} 65%)` }}>
      <div style={{ position: "absolute", left: (1920 - w) / 2, top: WIN.top, width: w, height: h, borderRadius: 14, overflow: "hidden", boxShadow: `0 0 0 1px ${C.edge}, 0 30px 80px rgba(0,0,0,0.5)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${WIN.scale})`, transformOrigin: "0 0" }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
}

export function Clip({ sc }: P) {
  let acc = 0;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Window>
        {sc.pieces!.map((p, i) => {
          const from = fr(acc);
          acc += p.dur;
          const len = fr(acc) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={len}>
              <OffthreadVideo src={staticFile(`rekaman/${sc.clip}.mp4`)} startFrom={fr(p.from)} endAt={fr(p.to) + 2} playbackRate={(p.to - p.from) / p.dur} muted style={fill} />
            </Sequence>
          );
        })}
      </Window>
      {(sc.sfx ?? []).map((x, i) => (
        <Sequence key={`a${i}`} from={fr(x.at)}>
          <Audio src={staticFile(x.src)} volume={x.vol ?? 1} />
        </Sequence>
      ))}
      <StepChip label={sc.label ?? ""} />
    </AbsoluteFill>
  );
}

export function Gambar({ sc }: P) {
  const f = useCurrentFrame();
  const k = f / (sc.dur * FPS);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Window>
        <div style={{ ...fill, overflow: "hidden" }}>
          <Img src={staticFile("gambar/teks-dipotong.png")} style={{ ...fill, objectFit: "cover", transformOrigin: "50% 62%", transform: `scale(${1 + 0.08 * k})` }} />
        </div>
      </Window>
      <StepChip label={sc.label ?? ""} />
    </AbsoluteFill>
  );
}

/* =====================================================================
 * Cara kerja AI
 * ===================================================================*/
const BOX = [
  { n: "01", t: "Bedah Skripsi", s: "Claude mencari celah antar bab" },
  { n: "02", t: "Panel Penguji", s: "3 persona + Moderator" },
  { n: "03", t: "Detektor Selaan", s: "durasi · “eee” · keluar topik" },
  { n: "04", t: "Penilai", s: "rubrik 5 dimensi" },
];

function Arrow({ on }: { on: number }) {
  return (
    <svg width="44" height="24" viewBox="0 0 44 24" style={{ opacity: on }}>
      <path d="M2 12H38M30 4l8 8-8 8" fill="none" stroke={C.ash} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Pill({ children, at, tone = "dark" }: { children: ReactNode; at: number; tone?: "dark" | "red" | "ok" }) {
  const v = useIn(at);
  const bg = tone === "red" ? "rgba(200,50,30,0.16)" : tone === "ok" ? "rgba(143,196,168,0.14)" : C.slate;
  const bd = tone === "red" ? C.redSoft : tone === "ok" ? "#8FC4A8" : C.edge;
  return (
    <div style={{ opacity: v, transform: `translateY(${lerp(v, 18, 0)}px)`, padding: "16px 24px", borderRadius: 8, border: `1.5px solid ${bd}`, background: bg, fontFamily: SANS, fontWeight: 500, fontSize: 27, color: C.paper }}>
      {children}
    </div>
  );
}

export function Ai({ sc, N }: P) {
  const t = useSec();
  const at = voAt(sc);
  const w = (id: string, word: string, nth = 0) => at[id] + wordAt(N, id, word, nth);
  const act = t >= at.ai4 ? 3 : t >= at.ai3 ? 2 : t >= at.ai2 ? 1 : t >= at.ai1 ? 0 : -1;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${C.night} 0%, ${C.ink} 60%)`, color: C.paper }}>
      <div style={{ position: "absolute", left: 120, top: 84 }}>
        <Rise at={0.1}>
          <Mono style={{ color: C.redSoft }}>Cara kerja</Mono>
        </Rise>
        <Rise at={0.2}>
          <div style={{ fontFamily: SERIF, fontSize: 72, marginTop: 4 }}>Empat komponen AI</div>
        </Rise>
      </div>
      {/* alur */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Rise at={at.ai0}>
          <div style={{ width: 120, textAlign: "center" }}>
            <svg width="64" height="78" viewBox="0 0 64 78">
              <path d="M6 4h36l16 16v54H6z" fill={C.sheet} />
              <path d="M42 4v16h16" fill={C.fog} />
              <path d="M16 36h32M16 46h32M16 56h22" stroke={C.ash} strokeWidth="3" />
            </svg>
            <Mono style={{ fontSize: 15, color: C.fog, marginTop: 6 }}>PDF skripsi</Mono>
          </div>
        </Rise>
        {BOX.map((b, i) => {
          const on = useIn(at.ai0 + 0.15 + i * 0.18);
          const isAct = act === i;
          const dim = act >= 0 && !isAct;
          return (
            <div key={b.n} style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Arrow on={on} />
              <div
                style={{
                  width: 300,
                  height: 170,
                  padding: "22px 24px",
                  borderRadius: 10,
                  border: `2px solid ${isAct ? C.redSoft : C.edge}`,
                  background: isAct ? C.slate : "rgba(42,45,53,0.45)",
                  opacity: on * (dim ? 0.42 : 1),
                  transform: `translateY(${lerp(on, 24, 0)}px) scale(${isAct ? 1.05 : 1})`,
                  boxShadow: isAct ? "0 0 0 6px rgba(240,122,102,0.12), 0 20px 50px rgba(0,0,0,0.35)" : undefined,
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: 18, color: isAct ? C.redSoft : C.ash }}>{b.n}</div>
                <div style={{ fontFamily: SERIF, fontSize: 42, marginTop: 4 }}>{b.t}</div>
                <div style={{ fontFamily: SANS, fontSize: 19, color: C.fog, marginTop: 6 }}>{b.s}</div>
              </div>
            </div>
          );
        })}
        <Arrow on={useIn(at.ai0 + 0.9)} />
        <Rise at={at.ai0 + 1.0}>
          <Mono style={{ fontSize: 17, color: C.fog, width: 90 }}>Rapor</Mono>
        </Rise>
      </div>

      {/* detail tiap komponen */}
      <Between a={at.ai1} b={at.ai2 - 0.2}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <Pill at={w("ai1", "diekstrak")}>Ekstrak teks per halaman</Pill>
            <Pill at={w("ai1", "dipotong")}>Potong per bab</Pill>
            <Pill at={w("ai1", "claude")} tone="red">Claude mencari celah antar bab</Pill>
          </div>
          <div style={{ display: "flex", gap: 30 }}>
            <QuoteCard at={w("ai1", "setiap")} q="“…sampel penelitian ini berjumlah 30 responden…”" hlm="hlm. 42" verdict={{ at: w("ai1", "mengecek"), ok: true, txt: "Ada di PDF · dipakai" }} />
            <QuoteCard at={w("ai1", "kalau")} q="“…seluruh hipotesis terbukti sangat kuat…”" hlm="hlm. ?" verdict={{ at: w("ai1", "dibuang"), ok: false, txt: "Tidak ditemukan · dibuang" }} />
          </div>
        </div>
      </Between>
      <Between a={at.ai2} b={at.ai3 - 0.2}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <Pill at={w("ai2", "moderator")} tone="red">Moderator · siapa bertanya, kapan jawaban dikejar</Pill>
          <div style={{ display: "flex", gap: 40 }}>
            {[
              ["Ketua", "membuka & menjaga alur"],
              ["Metodologi", "mengejar metode & data"],
              ["Substansi", "menguji isi & kontribusi"],
            ].map(([n, s], i) => (
              <Rise key={n} at={at.ai2 + 0.3 + i * 0.2}>
                <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 26px 16px 16px", borderRadius: 999, background: C.slate, border: `1.5px solid ${C.edge}` }}>
                  <div style={{ width: 58, height: 58, borderRadius: "50%", background: [C.fog, C.redSoft, "#8A6A4A"][i] }} />
                  <div>
                    <div style={{ fontFamily: SERIF, fontSize: 34 }}>{n}</div>
                    <div style={{ fontFamily: SANS, fontSize: 19, color: C.fog }}>{s}</div>
                  </div>
                </div>
              </Rise>
            ))}
          </div>
        </div>
      </Between>
      <Between a={at.ai3} b={at.ai4 - 0.2}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 28 }}>
          <Meter at={w("ai3", "durasi")} title="Durasi jawaban" big="60 dtk" sub="batas di tingkat Killer" k={clamp01((t - w("ai3", "durasi")) / 2.5)} />
          <Meter at={w("ai3", "jumlah")} title="Jumlah “eee”" big={`${Math.min(4, Math.max(0, Math.floor((t - w("ai3", "jumlah")) / 0.45) + 1))} / 4`} sub="dalam 30 detik → dipotong" k={clamp01((t - w("ai3", "jumlah")) / 1.8)} red />
          <Meter at={w("ai3", "keluar")} title="Keluar topik" big="Claude Haiku" sub="cek relevansi jawaban" k={clamp01((t - w("ai3", "keluar")) / 1.5)} />
        </div>
      </Between>
      <Between a={at.ai4} b={sc.dur}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          {[
            ["Ketepatan isi", 30],
            ["Kelengkapan", 20],
            ["Argumentasi", 20],
            ["Struktur", 15],
            ["Cara bicara", 15],
          ].map(([n, p], i) => {
            const v = useIn(at.ai4 + 0.2 + i * 0.12);
            return (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: 22, opacity: v }}>
                <div style={{ width: 230, textAlign: "right", fontFamily: SANS, fontWeight: 500, fontSize: 25 }}>{n}</div>
                <div style={{ width: 640, height: 14, borderRadius: 7, background: C.slate }}>
                  <div style={{ width: `${(Number(p) / 30) * 100 * v}%`, height: "100%", borderRadius: 7, background: i === 0 ? C.redSoft : C.fog }} />
                </div>
                <div style={{ width: 70, fontFamily: MONO, fontSize: 20, color: C.fog }}>{p}%</div>
              </div>
            );
          })}
        </div>
      </Between>
    </AbsoluteFill>
  );
}

function QuoteCard({ at, q, hlm, verdict }: { at: number; q: string; hlm: string; verdict: { at: number; ok: boolean; txt: string } }) {
  const v = useIn(at);
  const d = useIn(verdict.at);
  const bad = !verdict.ok;
  return (
    <div style={{ width: 560, opacity: v * (bad ? lerp(d, 1, 0.55) : 1), transform: `translateY(${lerp(v, 24, 0)}px)`, background: C.sheet, color: C.ink, borderRadius: 8, padding: "22px 26px", position: "relative" }}>
      <div style={{ fontFamily: SERIF, fontSize: 32, lineHeight: 1.2, textDecoration: bad && d > 0.5 ? `line-through ${C.red}` : undefined }}>
        <span style={{ background: verdict.ok ? C.highlighter : undefined }}>{q}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
        <Mono style={{ fontSize: 16, color: C.inkSoft }}>{hlm}</Mono>
        <div style={{ opacity: d, transform: `scale(${lerp(d, 1.3, 1)})`, fontFamily: MONO, fontSize: 16, letterSpacing: "0.06em", padding: "6px 10px", borderRadius: 4, background: verdict.ok ? C.pass : C.red, color: C.paper }}>
          {verdict.ok ? "✓ " : "✗ "}
          {verdict.txt}
        </div>
      </div>
    </div>
  );
}

function Meter({ at, title, big, sub, k, red }: { at: number; title: string; big: string; sub: string; k: number; red?: boolean }) {
  const v = useIn(at);
  return (
    <div style={{ width: 400, padding: "24px 28px", borderRadius: 10, background: C.slate, border: `1.5px solid ${red ? C.redSoft : C.edge}`, opacity: v, transform: `translateY(${lerp(v, 24, 0)}px)` }}>
      <Mono style={{ fontSize: 16, color: C.fog }}>{title}</Mono>
      <div style={{ fontFamily: SERIF, fontSize: 56, marginTop: 6, color: red ? C.redSoft : C.paper }}>{big}</div>
      <div style={{ height: 8, borderRadius: 4, background: C.edge, marginTop: 10 }}>
        <div style={{ width: `${k * 100}%`, height: "100%", borderRadius: 4, background: red ? C.redSoft : C.fog }} />
      </div>
      <div style={{ fontFamily: SANS, fontSize: 19, color: C.fog, marginTop: 12 }}>{sub}</div>
    </div>
  );
}

/* =====================================================================
 * Babak 4 · kelayakan dan dampak
 * ===================================================================*/
export function Kelayakan({ sc, N }: P) {
  const at = voAt(sc);
  const w = (word: string, nth = 0) => at.f1 + wordAt(N, "f1", word, nth);
  const stack = [
    { n: "Claude", r: "Penalaran: bedah skripsi, penguji, penilai", t: w("claude") },
    { n: "Deepgram Nova-3", r: "Suara → teks, bahasa Indonesia", t: w("deepgram") },
    { n: "ElevenLabs", r: "Teks → suara, tiga persona penguji", t: w("elevenlabs") },
    { n: "Supabase", r: "Data skripsi, hanya bisa diakses pemiliknya", t: w("supabase") },
    { n: "Vercel", r: "Hosting web", t: w("supabase") + 0.5 },
  ];
  return (
    <AbsoluteFill style={{ background: C.paper, color: C.ink }}>
      <div style={{ position: "absolute", left: 120, top: 120, width: 760 }}>
        <Rise at={0.1}>
          <Mono style={{ color: C.red }}>Kelayakan</Mono>
        </Rise>
        <Rise at={0.25}>
          <div style={{ fontFamily: SERIF, fontSize: 84, lineHeight: 1.02, marginTop: 8 }}>
            Sudah bisa dicoba, <span style={{ fontStyle: "italic", color: C.red }}>dari awal sampai akhir.</span>
          </div>
        </Rise>
        <div style={{ display: "flex", gap: 24, marginTop: 56 }}>
          {[
            ["≤ 2,5 dtk", "jeda suara penguji"],
            ["≤ 90 dtk", "bedah skripsi 80 halaman"],
          ].map(([b, s], i) => (
            <Rise key={b} at={1.2 + i * 0.25}>
              <div style={{ width: 340, padding: "24px 28px", background: C.sheet, border: `1px solid ${C.rule}`, borderRadius: 10 }}>
                <div style={{ fontFamily: SERIF, fontSize: 64 }}>{b}</div>
                <div style={{ fontFamily: SANS, fontSize: 22, color: C.inkSoft, marginTop: 4 }}>{s}</div>
                <Mono style={{ fontSize: 14, color: C.inkSoft, marginTop: 14 }}>Target</Mono>
              </div>
            </Rise>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 1000, right: 120, top: 150 }}>
        <Rise at={w("versi")}>
          <Mono style={{ color: C.inkSoft, marginBottom: 18 }}>Versi penuh</Mono>
        </Rise>
        {stack.map((s) => (
          <Rise key={s.n} at={s.t}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 24, padding: "20px 0", borderTop: `1px solid ${C.rule}` }}>
              <div style={{ width: 290, fontFamily: SERIF, fontSize: 44 }}>{s.n}</div>
              <div style={{ flex: 1, fontFamily: SANS, fontSize: 23, color: C.inkSoft }}>{s.r}</div>
            </div>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
}

export function Dampak({ sc, N }: P) {
  const at = voAt(sc);
  const w = (word: string, nth = 0) => at.f2 + wordAt(N, "f2", word, nth);
  const rows = [
    { t: w("menemukan"), a: "Tahu titik lemah", b: "sebelum dosen menemukannya" },
    { t: w("terbiasa"), a: "Terbiasa dipotong", b: "sebelum hari H" },
    { t: w("melihat"), a: "Perkembangan terukur", b: "skor & rasa tegang per sesi" },
  ];
  const target = w("target");
  const kampus = w("ke");
  const tv = useIn(target);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 70% 40%, ${C.night} 0%, ${C.ink} 60%)`, color: C.paper }}>
      <div style={{ position: "absolute", left: 120, top: 120 }}>
        <Rise at={0.1}>
          <Mono style={{ color: C.redSoft }}>Dampak</Mono>
        </Rise>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 26 }}>
          {rows.map((r, i) => (
            <Rise key={r.a} at={r.t}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
                <span style={{ fontFamily: MONO, fontSize: 20, color: C.redSoft }}>0{i + 1}</span>
                <span style={{ fontFamily: SERIF, fontSize: 66 }}>{r.a}</span>
                <span style={{ fontFamily: SANS, fontSize: 26, color: C.fog }}>{r.b}</span>
              </div>
            </Rise>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", right: 130, top: 560, width: 640, opacity: tv, transform: `translateY(${lerp(tv, 30, 0)}px)` }}>
        <Mono style={{ color: C.fog }}>Target</Mono>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontFamily: SERIF, fontSize: 190, color: C.redSoft, lineHeight: 1 }}>−2</span>
          <span style={{ fontFamily: SERIF, fontSize: 60 }}>poin</span>
        </div>
        <div style={{ fontFamily: SANS, fontSize: 28, color: C.fog }}>rasa tegang setelah 3 sesi latihan</div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 640, width: 820 }}>
        <Rise at={kampus}>
          <div style={{ borderLeft: `4px solid ${C.redSoft}`, paddingLeft: 26 }}>
            <div style={{ fontFamily: SERIF, fontSize: 52, lineHeight: 1.1 }}>Untuk semua mahasiswa tingkat akhir,</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 52, color: C.fog, lineHeight: 1.1 }}>tanpa menambah beban dosen.</div>
          </div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
}

/* =====================================================================
 * Penutup
 * ===================================================================*/
export function Tutup({ sc, N }: P) {
  const t = useSec();
  const at = voAt(sc);
  const w = (word: string) => at.tutup + wordAt(N, "tutup", word);
  const credit = w("terima") + 0.3;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${C.slate} 0%, ${C.night} 22%, ${C.ink} 55%)`, color: C.paper, alignItems: "center" }}>
      <div style={{ marginTop: 200, display: "flex", alignItems: "center", gap: 34 }}>
        <Rise at={0.1}>
          <LogoMark size={110} dark />
        </Rise>
        <Rise at={0.25}>
          <div style={{ fontFamily: SERIF, fontSize: 170, lineHeight: 1 }}>Sidangin</div>
        </Rise>
      </div>
      <div style={{ marginTop: 54, textAlign: "center" }}>
        <Rise at={w("lebih")}>
          <div style={{ fontFamily: SERIF, fontSize: 64 }}>
            Lebih baik <span style={{ fontStyle: "italic", color: C.redSoft }}>dipotong AI</span> hari ini,
          </div>
        </Rise>
        <Rise at={w("daripada")}>
          <div style={{ fontFamily: SERIF, fontSize: 64, color: C.fog }}>daripada panik di depan dosen besok.</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", bottom: 160, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: clamp01((t - credit) / 0.5) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {TIM.map((m) => (
            <Avatar key={m.k} m={m} size={52} dark />
          ))}
          <div style={{ marginLeft: 12, fontFamily: SANS, fontWeight: 500, fontSize: 24 }}>Tim Mama Papa Bangga · Institut Teknologi Sepuluh Nopember</div>
        </div>
        <Mono style={{ fontSize: 15, color: C.ash, letterSpacing: "0.08em" }}>Musik & footage: Mixkit · Suara AI: ElevenLabs · Prototipe: Next.js</Mono>
      </div>
    </AbsoluteFill>
  );
}

