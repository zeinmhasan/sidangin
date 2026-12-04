import Link from "next/link";
import { ExaminerAvatar } from "@/components/ExaminerAvatar";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 text-center text-paper">
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 40%, #2E3139 0%, #16181D 55%)" }} />
      <ExaminerAvatar who="ketua" expression="killer" width={180} className="relative" />
      <div className="relative h-3.5 w-[320px] border-t-2 border-edge bg-desk" />
      <p className="mono relative mt-8 text-xs tracking-[0.1em] text-ash">404 · KETUA SIDANG</p>
      <p className="serif relative mt-3 max-w-[560px] text-[40px] leading-[1.15]">“Halaman ini tidak ada di skripsi saudara.”</p>
      <Link href="/beranda" className="relative mt-8 inline-flex min-h-12 items-center rounded-[4px] bg-red-pen px-6 font-medium text-paper no-underline">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
