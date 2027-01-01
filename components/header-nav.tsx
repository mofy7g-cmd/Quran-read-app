"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  BookIcon,
  BookmarkIcon,
  NoteIcon,
  UserIcon,
  LogoutIcon,
  MenuIcon,
  CloseIcon,
} from "@/components/icons";

const NAV = [
  { href: "/surahs", label: "সূরাসমূহ", icon: BookIcon },
  { href: "/bookmarks", label: "বুকমার্ক", icon: BookmarkIcon },
  { href: "/notes", label: "নোট", icon: NoteIcon },
  { href: "/dashboard", label: "ড্যাশবোর্ড", icon: UserIcon },
];

export function HeaderNav({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const links = (
    <>
      {NAV.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-night-800 text-gold-200"
                : "text-night-100/85 hover:bg-night-800/70 hover:text-white"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      <nav className="hidden items-center gap-1 md:flex">{links}</nav>

      <div className="hidden items-center gap-2 md:flex">
        {user ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-night-700 bg-night-900 py-1 pl-1 pr-3 text-sm font-medium text-night-100 transition hover:border-gold-500/60"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-night-500 to-night-700 text-xs font-bold text-gold-200">
                {user.name.trim().charAt(0) || "?"}
              </span>
              <span className="max-w-28 truncate">{user.name}</span>
            </button>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-night-100 bg-white text-night-900 shadow-xl">
                  <div className="border-b border-night-100 bg-night-50 px-4 py-3">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-night-500">{user.email}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-night-50"
                  >
                    <UserIcon className="h-4 w-4 text-night-500" /> আমার ড্যাশবোর্ড
                  </Link>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      signOut();
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50"
                  >
                    <LogoutIcon className="h-4 w-4" /> সাইন আউট
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <Link
              href="/auth/signin"
              className="rounded-lg px-3 py-2 text-sm font-medium text-night-100/85 transition hover:bg-night-800/70 hover:text-white"
            >
              সাইন ইন
            </Link>
            <Link
              href="/auth/signup"
              className="rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 px-4 py-2 text-sm font-bold text-night-950 shadow-md shadow-gold-900/20 transition hover:from-gold-200 hover:to-gold-400"
            >
              নিবন্ধন
            </Link>
          </>
        )}
      </div>

      <button
        className="grid h-10 w-10 place-items-center rounded-lg text-night-100 hover:bg-night-800 md:hidden"
        onClick={() => setOpen((v) => !v)}
        aria-label="মেনু"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-16 z-30 border-b border-night-800 bg-night-950 p-3 shadow-xl md:hidden">
          <nav className="flex flex-col gap-1">{links}</nav>
          <div className="mt-2 border-t border-night-800 pt-2">
            {user ? (
              <>
                <p className="px-3 py-2 text-sm text-night-200">
                  {user.name} · {user.email}
                </p>
                <button
                  onClick={() => {
                    setOpen(false);
                    signOut();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-300 hover:bg-night-800"
                >
                  <LogoutIcon className="h-4 w-4" /> সাইন আউট
                </button>
              </>
            ) : (
              <div className="flex gap-2 px-1 pb-1">
                <Link
                  href="/auth/signin"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-night-700 px-3 py-2 text-center text-sm font-medium text-night-100"
                >
                  সাইন ইন
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg bg-gold-400 px-3 py-2 text-center text-sm font-bold text-night-950"
                >
                  নিবন্ধন
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
