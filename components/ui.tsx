"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { APP_NAME } from "@/lib/config";
import { useDB } from "@/lib/store";
import { cx } from "@/lib/utils";

/* ---------- Hidrasi & penjaga akses ---------- */

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/**
 * Halaman aplikasi hanya dirender di klien (data ada di localStorage).
 * Belum masuk → /masuk. Belum onboarding → /onboarding.
 */
export function Gate({ children, needThesis = false, onboarding = false }: { children: ReactNode; needThesis?: boolean; onboarding?: boolean }) {
  const mounted = useMounted();
  const router = useRouter();
  const { loggedIn, onboarded, thesis } = useDB();

  const target = !mounted
    ? null
    : !loggedIn
      ? "/masuk"
      : !onboarded && !onboarding
        ? "/onboarding"
        : needThesis && !thesis
          ? "/beranda"
          : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  if (!mounted || target) return null;
  return <>{children}</>;
}

/* ---------- Header ---------- */

/** Simbol panel penguji: tiga penguji di balik meja, penguji tengah sedang bertanya. */
export function LogoMark({ size = 28, dark = false, className }: { size?: number; dark?: boolean; className?: string }) {
  const accent = dark ? "var(--color-red-soft)" : "var(--color-red-pen)";
  return (
    <svg viewBox="8 26 84 52" width={size * (84 / 52)} height={size} aria-hidden className={className}>
      <circle cx="25" cy="44" r="8.5" fill="currentColor" />
      <path d="M12 70V68A13 13 0 0 1 38 68V70Z" fill="currentColor" />
      <circle cx="75" cy="44" r="8.5" fill="currentColor" />
      <path d="M62 70V68A13 13 0 0 1 88 68V70Z" fill="currentColor" />
      <circle cx="50" cy="38" r="8.5" fill={accent} />
      <path d="M37 70V62A13 13 0 0 1 63 62V70Z" fill={accent} />
      <path d="M11.5 74H88.5" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = 28, href = "/beranda", dark = false, className }: { size?: number; href?: string | null; dark?: boolean; className?: string }) {
  const el = (
    <span className={cx("serif inline-flex items-center", className)} style={{ fontSize: size, gap: size * 0.32 }}>
      <LogoMark size={size * 0.78} dark={dark} className="shrink-0 -translate-y-[0.04em]" />
      {APP_NAME}
    </span>
  );
  return href ? (
    <Link href={href} className="no-underline">
      {el}
    </Link>
  ) : (
    el
  );
}

const NAV = [
  { href: "/beranda", label: "Beranda" },
  { href: "/peta", label: "Peta Rawan" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/pengaturan", label: "Pengaturan" },
];

export function AppHeader({ right, nav = true }: { right?: ReactNode; nav?: boolean }) {
  const path = usePathname();
  const { profile, thesis } = useDB();
  const links = NAV.map((n) =>
    n.href === "/peta" ? (thesis ? { ...n, href: `/skripsi/${thesis.id}/peta-rawan` } : null) : n,
  ).filter(Boolean) as typeof NAV;

  return (
    <header className="flex h-16 items-center gap-8 border-b border-rule px-5 sm:px-10">
      <Logo />
      {nav ? (
        <nav className="flex flex-1 gap-6 text-sm">
          {links.map((n) => {
            const on = n.href === "/beranda" ? path === "/beranda" : path.startsWith(n.href.replace("/peta-rawan", ""));
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cx(
                  "pb-0.5 no-underline transition-colors hover:text-red-pen",
                  on ? "border-b-[1.5px] border-ink text-ink" : "text-ink-soft",
                  n.href === "/pengaturan" && "hidden sm:inline",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      ) : (
        <span className="flex-1" />
      )}
      {right ?? (
        <Link
          href="/pengaturan"
          aria-label="Pengaturan akun"
          className="inline-flex size-[34px] items-center justify-center rounded-full bg-ink text-sm text-paper no-underline"
        >
          {profile.nickname.charAt(0).toUpperCase()}
        </Link>
      )}
    </header>
  );
}

export function CancelLink({ href = "/beranda", label = "Batal" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="text-sm text-ink-soft underline hover:text-red-pen">
      {label}
    </Link>
  );
}

/* ---------- Tombol ---------- */

type BtnVariant = "red" | "ink" | "paper" | "outline" | "outline-light" | "ghost" | "ghost-light";

const VARIANT: Record<BtnVariant, string> = {
  red: "bg-red-pen text-paper hover:brightness-110",
  ink: "bg-ink text-paper hover:bg-slate",
  paper: "bg-paper text-ink hover:bg-sheet",
  outline: "border border-ink text-ink hover:bg-ink/5",
  "outline-light": "border border-edge text-paper hover:border-ash",
  ghost: "text-ink-soft hover:text-ink",
  "ghost-light": "text-ash hover:text-paper",
};

export function btn(variant: BtnVariant = "red", size: "md" | "lg" | "sm" = "md", extra?: string) {
  return cx(
    "inline-flex items-center justify-center gap-2.5 rounded-[4px] font-medium no-underline transition-[background,filter,color,border-color] duration-200 ease-[var(--ease-pen)] disabled:bg-pencil disabled:text-paper disabled:brightness-100",
    size === "lg" && "min-h-[52px] px-[26px] py-3.5 text-base",
    size === "md" && "min-h-12 px-[22px] py-3 text-[15px]",
    size === "sm" && "min-h-11 px-4 py-2.5 text-sm",
    VARIANT[variant],
    extra,
  );
}

export function Pill({ children, tone = "line", className }: { children: ReactNode; tone?: "line" | "red" | "dark" | "red-line"; className?: string }) {
  return (
    <span
      className={cx(
        "mono inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] tracking-[0.1em]",
        tone === "line" && "border border-pencil text-ink-soft",
        tone === "red" && "bg-red-pen text-paper",
        tone === "dark" && "border border-edge text-fog",
        tone === "red-line" && "border border-red-pen text-red-soft",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Ikon dokumen bertumpuk dengan coretan merah (Beranda, Pengaturan). */
export function ThesisIcon({ width = 72, height = 84 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 72 84" aria-hidden>
      <rect x="10" y="8" width="56" height="72" rx="2" fill="#E9E3D6" stroke="#D9D2C3" />
      <rect x="4" y="2" width="56" height="72" rx="2" fill="#FBF9F4" stroke="#B8B2A5" />
      <g stroke="#D9D2C3" strokeWidth="2">
        <path d="M12 16h40M12 24h40M12 32h28M12 48h40M12 56h34" />
      </g>
      <path d="M12 40 q4 -3 8 0 t8 0 t8 0 t8 0" stroke="#C8321E" strokeWidth="1.8" fill="none" />
      <path d="M12 64 q4 -3 8 0 t8 0 t8 0" stroke="#C8321E" strokeWidth="1.8" fill="none" />
    </svg>
  );
}

export const RISK = {
  high: { label: "RISIKO TINGGI", color: "#C8321E", word: "tinggi" },
  medium: { label: "RISIKO SEDANG", color: "#B8860B", word: "sedang" },
  low: { label: "RISIKO RENDAH", color: "#8A8D94", word: "rendah" },
} as const;
