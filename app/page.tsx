import Link from "next/link";
import { FileUp, Lock, Map, Mic, Play } from "lucide-react";
import { ExaminerAvatar } from "@/components/ExaminerAvatar";
import { APP_NAME } from "@/lib/config";

const btn = "inline-flex min-h-11 items-center gap-2.5 rounded-[4px] px-6 py-3.5 text-base font-medium no-underline";

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink text-paper">
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 62%, #2E3139 0%, #22252C 20%, #16181D 48%)" }} />
        <header className="relative flex flex-wrap items-center gap-7 px-6 py-6 sm:px-12">
          <span className="serif text-[30px]">{APP_NAME}</span>
          <nav className="flex flex-1 gap-6 text-sm text-fog">
            <a href="#cara" className="no-underline hover:text-paper">Cara kerja</a>
            <a href="#privasi" className="no-underline hover:text-paper">Privasi</a>
          </nav>
          <Link href="/masuk" className="text-sm no-underline hover:text-red-soft">Masuk</Link>
          <Link href="/daftar" className={`${btn} bg-paper !px-[18px] !py-2.5 text-sm text-ink`}>Coba gratis</Link>
        </header>

        <div className="rise relative mx-auto max-w-[980px] px-6 pt-16 text-center">
          <h1 className="serif m-0 text-[56px] leading-[0.98] tracking-[-0.02em] md:text-[104px]">
            Latihan sidang yang
            <br />
            <span className="italic text-red-soft">berani memotongmu.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[560px] text-[19px] text-fog">
            Unggah skripsimu. Tiga penguji bersuara akan mengejar bagian terlemahnya.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/daftar" className={`${btn} bg-red-pen text-paper hover:brightness-110`}>Mulai sidang latihan</Link>
            <a href="#cara" className={`${btn} border border-edge text-paper hover:border-ash`}>
              <Play size={18} strokeWidth={1.5} aria-hidden />
              Lihat 60 detik
            </a>
          </div>
        </div>

        <div className="relative mx-auto mt-14 max-w-[900px] px-6">
          <div className="grid grid-cols-3 items-end">
            <div className="flex justify-center opacity-55">
              <ExaminerAvatar who="ketua" width={190} decorative />
            </div>
            <div className="relative flex justify-center">
              <span aria-hidden className="ring absolute left-1/2 top-3.5 -ml-[85px] size-[170px] rounded-full border-2 border-paper" />
              <ExaminerAvatar who="metodologi" width={210} speaking idle={false} />
            </div>
            <div className="flex justify-center opacity-55">
              <ExaminerAvatar who="substansi" width={190} decorative idleDelay="-1.8s" />
            </div>
          </div>
          <div className="h-14 border-t-2 border-edge bg-desk" />
        </div>

        <div className="relative mx-auto max-w-[680px] px-6 pb-[72px] pt-8 text-center">
          <p className="m-0 text-lg text-fog">“Eee… jadi waktu itu, eee, saya ikut saran kakak tingkat, emm…”</p>
          <div aria-hidden className="mt-3 flex items-center">
            <span className="slash-loop h-[3px] flex-1 bg-red-pen" />
            <span className="mono tag-loop ml-2.5 rounded-[2px] bg-red-pen px-2.5 py-[3px] text-xs tracking-[0.1em]">DIPOTONG · 1:34</span>
          </div>
          <p className="serif mt-5 text-[34px] leading-[1.2]">“Sebentar, saya potong. Intinya apa?”</p>
        </div>
      </section>

      <section id="cara" className="bg-paper px-6 py-24 text-ink sm:px-12">
        <div className="mx-auto max-w-[1200px]">
          <p className="lbl">CARA KERJA</p>
          <h2 className="serif mt-2 text-[44px] leading-none md:text-[64px]">Empat pemberhentian sebelum hari-H.</h2>
          <div className="relative mt-14">
            <svg aria-hidden viewBox="0 0 1200 120" className="absolute left-0 top-0 hidden h-[120px] w-full md:block">
              <path className="flow" d="M150 60 C300 0 300 120 450 60 C600 0 600 120 750 60 C900 0 900 120 1050 60" fill="none" stroke="#16181D" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="relative grid grid-cols-2 gap-6 text-center md:grid-cols-4">
              <Stop title="Unggah" sub="PDF skripsimu">
                <FileUp size={44} strokeWidth={1.3} />
              </Stop>
              <Stop title="Peta Rawan" sub="titik yang akan diserang" dot>
                <Map size={48} strokeWidth={1.3} />
              </Stop>
              <Stop title="Sidang" sub="3 penguji, bersuara" dark>
                <Mic size={44} strokeWidth={1.3} />
              </Stop>
              <Stop title="Rapor" sub="lalu latihan lagi">
                <span className="serif text-[52px]">66</span>
              </Stop>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-paper px-6 pb-24 text-ink sm:px-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 border-t-2 border-ink md:grid-cols-3">
          {[
            ["Tiga suara,", "tiga sifat.", "Ketua yang tenang, Metodologi yang tajam, Substansi yang suka contoh tandingan."],
            ["Selaan", "sungguhan.", "Bertele-tele atau terlalu banyak “eee”? Kamu dipotong, seperti sidang asli."],
            ["Bukti,", "bukan tebakan.", "Setiap titik rawan menunjuk halaman dan kutipan asli skripsimu."],
          ].map(([a, b, c], i) => (
            <div key={a} className={i === 0 ? "py-8 pr-8" : "border-rule py-8 md:border-l md:px-8"}>
              <p className="serif text-[40px] leading-[1.1]">
                {a}
                <br />
                {b}
              </p>
              <p className="mt-3 text-ink-soft">{c}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="privasi" className="bg-sand px-6 py-16 text-ink sm:px-12">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-8">
          <Lock size={64} strokeWidth={1.2} aria-hidden />
          <p className="serif flex-[1_1_500px] text-[32px] leading-[1.2]">
            Skripsimu hanya untuk latihanmu. Tidak dipakai melatih model, dan bisa dihapus permanen kapan saja.
          </p>
        </div>
      </section>

      <section className="relative overflow-hidden px-6 py-[120px] text-center">
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 40%, #2E3139 0%, #16181D 50%)" }} />
        <p className="serif relative text-[48px] leading-none md:text-[72px]">Ruang sidang sudah siap.</p>
        <Link href="/daftar" className={`${btn} relative mt-8 bg-red-pen text-paper hover:brightness-110`}>Masuk ke ruang sidang</Link>
      </section>
      <footer className="flex flex-wrap justify-between gap-3 border-t border-slate px-6 py-6 text-[13px] text-ash sm:px-12">
        <span className="serif text-xl text-paper">{APP_NAME}</span>
        <span>Penilaian AI untuk latihan, bukan prediksi nilai sidang asli.</span>
      </footer>
    </div>
  );
}

function Stop({ title, sub, children, dark, dot }: { title: string; sub: string; children: React.ReactNode; dark?: boolean; dot?: boolean }) {
  return (
    <div>
      <span
        className={`relative mx-auto flex size-[120px] items-center justify-center rounded-full ${dark ? "bg-ink text-paper" : "border border-rule bg-sheet text-ink"}`}
        aria-hidden
      >
        {children}
        {dot && <span className="absolute right-[22px] top-[22px] size-3.5 rounded-full bg-red-pen" />}
      </span>
      <p className="serif mt-[18px] text-[28px]">{title}</p>
      <p className="mt-1 text-[15px] text-ink-soft">{sub}</p>
    </div>
  );
}
