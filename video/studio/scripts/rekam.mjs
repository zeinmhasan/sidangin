/**
 * Merekam layar aplikasi Sidangin (versi produksi di localhost:3123) untuk video.
 *   npm run rekam              semua klip
 *   npm run rekam -- sidang    hanya klip tertentu
 * Frame diambil lewat screencast Chrome (JPEG kualitas tinggi), lalu dirakit ffmpeg menjadi MP4 30 fps.
 * Hasil: public/rekaman/<klip>.mp4 dan src/data/rekaman.json
 * (penanda waktu per klip + kapan audio penguji diputar, dalam detik dari awal rekaman).
 */
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const BASE = "http://localhost:3123";
const OUT = resolve("public/rekaman");
const TMP = resolve("out/tmp-video");
const DATA = resolve("src/data/rekaman.json");
const STATE = resolve("out/state.json");
const VIEW = { width: 1920, height: 1080 };
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });
const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : {};
const only = process.argv.slice(2);

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--hide-scrollbars"],
});

/* ---------- skrip di dalam halaman: kursor, log audio, sembunyikan label naskah ---------- */
const INIT = () => {
  // Kursor tiruan (rekaman headless tidak punya kursor).
  const pos = JSON.parse(sessionStorage.getItem("__cur") || '{"x":1500,"y":760}');
  const mk = () => {
    if (document.getElementById("__cur")) return;
    const c = document.createElement("div");
    c.id = "__cur";
    c.innerHTML =
      '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M5 2.5l14 10.2-6.2 1.1-3.4 6.2z" fill="#16181D" stroke="#FBF9F4" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: "fixed", left: "0", top: "0", zIndex: "2147483647", pointerEvents: "none", transform: `translate(${pos.x - 5}px,${pos.y - 3}px)`, transition: "scale .12s", filter: "drop-shadow(0 2px 3px rgba(0,0,0,.25))" });
    document.documentElement.appendChild(c);
  };
  document.addEventListener("DOMContentLoaded", mk);
  document.addEventListener(
    "mousemove",
    (e) => {
      mk();
      const c = document.getElementById("__cur");
      c.style.transform = `translate(${e.clientX - 5}px,${e.clientY - 3}px)`;
      sessionStorage.setItem("__cur", JSON.stringify({ x: e.clientX, y: e.clientY }));
    },
    true,
  );
  document.addEventListener("mousedown", () => { const c = document.getElementById("__cur"); if (c) c.style.scale = "0.82"; }, true);
  document.addEventListener("mouseup", () => { const c = document.getElementById("__cur"); if (c) c.style.scale = "1"; }, true);

  // Catat kapan audio penguji diputar/dihentikan.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    try { window.__log?.("play", this.currentSrc || this.src); } catch {}
    return play.apply(this, arguments);
  };
  const pause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function () {
    try { if (!this.paused) window.__log?.("pause", this.currentSrc || this.src); } catch {}
    return pause.apply(this, arguments);
  };

  // Label "NASKAH CONTOH" tidak perlu terlihat di video.
  new MutationObserver(() =>
    document.querySelectorAll("span").forEach((el) => { if (el.textContent?.trim() === "NASKAH CONTOH") el.style.display = "none"; }),
  ).observe(document, { childList: true, subtree: true });

  // Latihan fokus: tanpa pengenalan suara, aplikasi memakai jawaban naskah contoh.
  if (location.pathname.endsWith("/latihan")) {
    delete window.webkitSpeechRecognition;
    delete window.SpeechRecognition;
  }
};

/* ---------- bantuan ---------- */
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function tools(page) {
  let cur = { x: 1500, y: 760 };
  const moveTo = async (x, y, ms = 650) => {
    const from = { ...cur };
    const n = Math.max(8, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) {
      const k = ease(i / n);
      await page.mouse.move(from.x + (x - from.x) * k, from.y + (y - from.y) * k);
      await page.waitForTimeout(16);
    }
    cur = { x, y };
  };
  const center = async (sel) => {
    const loc = typeof sel === "string" ? page.locator(sel).first() : sel;
    await loc.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {});
    const b = await loc.boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const click = async (sel, { ms = 650, wait = 250 } = {}) => {
    const c = await center(sel);
    await moveTo(c.x, c.y, ms);
    await page.waitForTimeout(wait);
    await page.mouse.down();
    await page.waitForTimeout(90);
    await page.mouse.up();
  };
  const has = (t) => page.evaluate((x) => document.body.innerText.includes(x), t);
  const until = async (fn, ms, step = 200) => {
    const t = Date.now();
    while (Date.now() - t < ms) { if (await fn()) return true; await page.waitForTimeout(step); }
    return false;
  };
  const scrollSmooth = async (dy, ms) => {
    const n = Math.round(ms / 16);
    const start = await page.evaluate(() => window.scrollY);
    for (let i = 1; i <= n; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), start + dy * ease(i / n));
      await page.waitForTimeout(16);
    }
  };
  return { moveTo, click, center, has, until, scrollSmooth, setCur: (p) => (cur = p) };
}

async function makeState() {
  const ctx = await browser.newContext({ viewport: VIEW });
  const page = await ctx.newPage();
  await page.goto(BASE + "/masuk");
  await page.click("button[type=submit]", { force: true });
  await page.waitForURL("**/beranda");
  await page.goto(BASE + "/pengaturan");
  await page.waitForTimeout(800);
  await page.click("button:has-text('Isi ulang data Dinda')", { force: true });
  await page.waitForURL("**/beranda");
  await ctx.storageState({ path: STATE });
  await ctx.close();
}

async function clip(name, opts, fn) {
  if (only.length && !only.includes(name)) return;
  if (opts.state !== false) await makeState();
  const ctx = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 1,
    permissions: ["microphone"],
    storageState: opts.state === false ? undefined : STATE,
  });
  const t0 = Date.now();
  const marks = {};
  const audio = [];
  await ctx.exposeFunction("__log", (kind, src) => audio.push({ kind, src: src.replace(/^.*\/audio\//, "audio/"), t: (Date.now() - t0) / 1000 }));
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  // Screencast: simpan tiap frame beserta waktunya.
  const dir = join(TMP, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const frames = [];
  const cdp = await ctx.newCDPSession(page);
  cdp.on("Page.screencastFrame", async ({ data: b64, metadata, sessionId }) => {
    const f = join(dir, `${String(frames.length).padStart(6, "0")}.jpg`);
    writeFileSync(f, Buffer.from(b64, "base64"));
    frames.push({ f, t: Math.max(0, metadata.timestamp * 1000 - t0) / 1000 });
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: VIEW.width, maxHeight: VIEW.height, everyNthFrame: 1 });
  const mark = (k) => (marks[k] = +((Date.now() - t0) / 1000).toFixed(3));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  process.stdout.write(`● ${name.padEnd(10)}`);
  await fn(page, mark, tools(page));
  mark("akhir");
  await cdp.send("Page.stopScreencast").catch(() => {});
  await page.waitForTimeout(200);
  await ctx.close();
  // Rakit frame (waktu tidak rata) menjadi video 30 fps: tiap frame output memakai
  // frame screencast terakhir yang sudah ada pada waktu itu.
  frames.sort((a, b) => a.t - b.t);
  const file = join(OUT, `${name}.mp4`);
  const n = Math.ceil(marks.akhir * 30);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-vf", "format=yuv420p", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-r", "30", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, fail) => ff.on("close", (c) => (c === 0 ? ok() : fail(new Error("ffmpeg " + c)))));
  let j = 0;
  let buf = null;
  for (let i = 0; i < n; i++) {
    const t = i / 30;
    let changed = buf === null;
    while (j + 1 < frames.length && frames[j + 1].t <= t) j++, (changed = true);
    if (changed) buf = readFileSync(frames[j].f);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await done;
  data[name] = { marks, audio };
  writeFileSync(DATA, JSON.stringify(data, null, 1));
  console.log(` ✓ ${marks.akhir.toFixed(1)} dtk, ${frames.length} frame`, Object.keys(marks).join(","), errors.length ? `\n  error halaman: ${errors.join(" | ")}` : "");
}

/* ---------- klip ---------- */

await clip("landing", { state: false }, async (page, mark, { moveTo }) => {
  await page.goto(BASE + "/");
  await page.waitForTimeout(1200);
  mark("mulai");
  await moveTo(1300, 640, 2500);
  await page.waitForTimeout(9000);
});

await clip("daftar", { state: false }, async (page, mark, { click, moveTo }) => {
  await page.goto(BASE + "/daftar");
  await page.waitForTimeout(1000);
  mark("mulai");
  await click("input[type=text]", { ms: 500 });
  await page.keyboard.type("Dinda", { delay: 55 });
  await click("input[type=email]", { ms: 350 });
  await page.keyboard.type("dinda@kampus.ac.id", { delay: 30 });
  await click("input[type=password]", { ms: 350 });
  await page.keyboard.type("rahasia123", { delay: 40 });
  await click("button[type=submit]", { ms: 450 });
  await page.waitForURL("**/onboarding");
  mark("onboarding");
  await page.waitForTimeout(1200);
  await click("button:has-text('Lanjut')");
  await page.waitForTimeout(1400);
  mark("onboarding2");
  await click("button:has-text('Lanjut')");
  await page.waitForTimeout(1200);
  mark("privasi");
  await click("input[type=checkbox]");
  await page.waitForTimeout(600);
  await click("button:has-text('Masuk ke Beranda')");
  await page.waitForURL("**/beranda");
  mark("beranda");
  await moveTo(1500, 700, 800);
  await page.waitForTimeout(1500);
});

await clip("unggah", {}, async (page, mark, { click, has, until }) => {
  await page.goto(BASE + "/skripsi/unggah");
  await page.waitForTimeout(1000);
  const baru = page.locator("text=UNGGAH BARU");
  if (await baru.count()) await baru.click({ force: true });
  const pilih = page.locator("text=Pilih file PDF");
  if (await pilih.count()) await pilih.click({ force: true });
  await page.waitForTimeout(600);
  mark("mulai");
  await click("text=Pakai skripsi contoh");
  mark("proses");
  await until(() => has("Lihat Peta Rawan").catch(() => false), 20000);
  mark("selesai");
  await page.waitForTimeout(2500);
});

await clip("peta", {}, async (page, mark, { click, moveTo }) => {
  await page.goto(BASE + "/skripsi/t-dinda/peta-rawan");
  await page.waitForTimeout(600);
  mark("mulai");
  await page.waitForTimeout(3500);
  await moveTo(900, 520, 1600);
  await page.waitForTimeout(2500);
  mark("klik-rawan");
  await click("text=Mulai dari paling rawan", { ms: 900 });
  await page.waitForTimeout(6500);
  mark("klik-hlm");
  await click("text=/Buka hlm\\. \\d+/", { ms: 900 });
  await page.waitForURL("**/pdf**");
  mark("pdf");
  await page.waitForTimeout(6000);
});

await clip("atur", {}, async (page, mark, { click, center, moveTo }) => {
  await page.goto(BASE + "/sidang/baru");
  await page.waitForSelector("text=pertanyaan siap");
  await page.waitForTimeout(600);
  mark("mulai");
  await click("button:has-text('Killer')", { ms: 800 });
  await page.waitForTimeout(700);
  await click("button:has-text('Suara')", { ms: 600 });
  await page.waitForTimeout(600);
  const box = await page.locator("#tension").boundingBox();
  const val = await page.locator("#tension").inputValue();
  const xAt = (v) => box.x + 8 + ((v - 1) / 9) * (box.width - 16);
  await moveTo(xAt(+val), box.y + box.height / 2, 700);
  await page.mouse.down();
  await moveTo(xAt(8), box.y + box.height / 2, 900);
  await page.mouse.up();
  await page.waitForTimeout(700);
  await moveTo(...Object.values(await center("button:has-text('Masuk ruang sidang')")), 700);
  await page.waitForTimeout(1500);
});

await clip("sidang", {}, async (page, mark, { has, until, moveTo }) => {
  await page.goto(BASE + "/sidang/baru");
  await page.waitForSelector("text=pertanyaan siap");
  await page.click("button:has-text('Killer')", { force: true });
  await page.click("button:has-text('Suara')", { force: true });
  await page.click("button:has-text('Masuk ruang sidang')", { force: true });
  await page.waitForURL("**/sidang/s*");
  await moveTo(1919, 1079, 50);
  await page.waitForTimeout(1500);
  await page.keyboard.press("s");
  // Lewati pembukaan Ketua dan pertanyaan pertama dengan cepat.
  for (let i = 0; i < 12 && !(await has("menunggu jawabanmu")); i++) { await page.keyboard.press("n"); await page.waitForTimeout(600); }
  await page.keyboard.press(" ");
  await until(async () => { if (await has("Kenapa tiga puluh")) return true; await page.keyboard.press("n"); await page.waitForTimeout(450); return false; }, 25000, 150);
  mark("tanya");
  await until(() => has("Metodologi menunggu jawabanmu"), 20000);
  mark("jawab");
  await until(() => has("eee ×2"), 20000);
  mark("eee2");
  if (!(await until(() => has("DIPOTONG"), 20000))) await page.keyboard.press("p");
  mark("dipotong");
  await until(() => has("saya potong"), 8000);
  await page.waitForTimeout(6500);
});

await clip("rapor", {}, async (page, mark, { scrollSmooth }) => {
  await page.goto(BASE + "/sidang/s4/rapor");
  await page.waitForTimeout(800);
  mark("mulai");
  await page.waitForTimeout(4500);
  await scrollSmooth(950, 3500);
  await page.waitForTimeout(3000);
  await scrollSmooth(1000, 3500);
  await page.waitForTimeout(3500);
});

await clip("latihan", {}, async (page, mark, { until }) => {
  await page.goto(BASE + "/sidang/s4/latihan");
  await page.waitForTimeout(800);
  mark("mulai");
  await until(() => page.url().includes("/latihan/rapor"), 150000, 400);
  await page.waitForTimeout(400);
  mark("rapor");
  await page.waitForTimeout(8000);
});

await clip("riwayat", {}, async (page, mark, { moveTo }) => {
  await page.goto(BASE + "/riwayat");
  await page.waitForTimeout(600);
  mark("mulai");
  await moveTo(1100, 560, 2000);
  await page.waitForTimeout(3500);
  await page.goto(BASE + "/siap");
  mark("siap");
  await page.waitForTimeout(6000);
});

await browser.close();
rmSync(TMP, { recursive: true, force: true });
console.log("\nSelesai.");
