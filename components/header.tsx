import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { HeaderNav } from "@/components/header-nav";

export async function Header() {
  const user = await getSessionUser();
  return (
    <header className="sticky top-0 z-40 border-b border-night-800/60 bg-night-950/95 text-white shadow-lg shadow-night-950/20 backdrop-blur">
      <div className="pattern-islamic-light absolute inset-0 opacity-[0.04] pointer-events-none" />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 text-night-950 shadow-md shadow-gold-900/30">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
              <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
            </svg>
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-bold tracking-wide text-gold-200">
              নূরুল কুরআন
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-night-200/70">
              Noorul Quran
            </span>
          </span>
        </Link>
        <HeaderNav user={user} />
      </div>
    </header>
  );
}
