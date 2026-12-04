"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ExaminerAvatar } from "@/components/ExaminerAvatar";
import { btn } from "@/components/ui";
import { APP_NAME } from "@/lib/config";
import { useDB } from "@/lib/store";
import { cx } from "@/lib/utils";

const field = "flex flex-col gap-1.5 text-sm";
const input =
  "min-h-11 rounded-[4px] border border-rule bg-sheet px-3.5 py-3 text-base text-ink outline-none focus:outline-2 focus:outline-offset-1 focus:outline-ink";

export function AuthScreen({ tab }: { tab: "masuk" | "daftar" }) {
  const router = useRouter();
  const { login, register, onboarded } = useDB();
  const [nick, setNick] = useState("Dinda");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const m = tab === "masuk";

  const go = (e?: FormEvent) => {
    e?.preventDefault();
    if (!m && pass && pass.length < 8) return setErr("Kata sandi minimal 8 karakter.");
    if (m) {
      login(email);
      router.push(useDB.getState().onboarded ? "/beranda" : "/onboarding");
    } else {
      register(nick, email);
      router.push("/onboarding");
    }
  };

  const google = () => {
    if (m) {
      login();
      router.push(onboarded ? "/beranda" : "/onboarding");
    } else {
      register(nick);
      router.push("/onboarding");
    }
  };

  return (
    <div className="flex min-h-screen flex-wrap bg-paper text-ink">
      <section className="relative flex min-h-[560px] flex-[1_1_520px] flex-col justify-between overflow-hidden bg-ink px-12 py-10 text-paper">
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 58%, #2E3139 0%, #16181D 50%)" }} />
        <Link href="/" className="serif relative text-[30px] text-paper no-underline">
          {APP_NAME}
        </Link>
        <div className="relative text-center">
          <p key={tab} className="serif fade-in mx-auto max-w-[460px] text-[44px] leading-[1.15]">
            “{m ? "Silakan masuk, saudara." : "Saudara peserta baru? Silakan."}”
          </p>
          <p className="mono mt-3 text-xs tracking-[0.1em] text-ash">KETUA SIDANG</p>
          <div className="mt-7 flex justify-center">
            <ExaminerAvatar key={tab} who="ketua" width={240} speaking />
          </div>
          <div className="-mx-12 h-10 border-t-2 border-edge bg-desk" />
        </div>
        <p className="relative text-[13px] text-ash">Skripsimu tidak dipakai melatih model.</p>
      </section>

      <section className="flex flex-[1_1_480px] items-center justify-center px-6 py-12">
        <div className="w-full max-w-[400px]">
          <div role="tablist" className="flex border-b border-rule">
            {(["masuk", "daftar"] as const).map((t) => (
              <Link
                key={t}
                href={`/${t}`}
                role="tab"
                aria-selected={tab === t}
                className={cx(
                  "-mb-px flex min-h-12 flex-1 items-center justify-center border-b-2 text-[15px] font-medium text-ink no-underline",
                  tab === t ? "border-ink" : "border-transparent",
                )}
              >
                {t === "masuk" ? "Masuk" : "Daftar"}
              </Link>
            ))}
          </div>
          <h1 className="serif mt-7 text-[44px] leading-[1.05]">{m ? "Selamat datang kembali." : "Daftar sidang latihan."}</h1>
          <button type="button" onClick={google} className={btn("outline", "md", "mt-6 w-full bg-sheet")}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#16181D" />
              <path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#5B5F68" />
              <path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 0 0 2 12c0 1.6.4 3.2 1.1 4.6z" fill="#8A8D94" />
              <path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" fill="#B8B2A5" />
            </svg>
            Lanjut dengan Google
          </button>
          <div className="my-5 flex items-center gap-3 text-[13px] text-ink-soft">
            <span className="h-px flex-1 bg-rule" />
            atau
            <span className="h-px flex-1 bg-rule" />
          </div>
          <form onSubmit={go} className="flex flex-col gap-4">
            {!m && (
              <label className={cx(field, "fade-in")}>
                Nama panggilan
                <input className={input} type="text" value={nick} onChange={(e) => setNick(e.target.value)} placeholder="Nama panggilanmu" />
              </label>
            )}
            <label className={field}>
              Email
              <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@kampus.ac.id" />
            </label>
            <label className={field}>
              Kata sandi
              <input className={input} type="password" value={pass} onChange={(e) => { setPass(e.target.value); setErr(""); }} placeholder="Minimal 8 karakter" />
            </label>
            {err && <p className="text-[13px] text-red-pen">{err}</p>}
            {m && (
              <a href="#" className="self-end text-[13px] text-ink-soft hover:text-red-pen">
                Lupa kata sandi?
              </a>
            )}
            <button type="submit" className={btn("red", "md", "mt-1 w-full")}>
              {m ? "Masuk" : "Buat akun"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
