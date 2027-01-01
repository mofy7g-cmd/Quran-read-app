"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { SparkIcon, BookIcon, HeadphonesIcon, BookmarkIcon } from "@/components/icons";

export function AuthForm({ mode, next }: { mode: "signin" | "signup"; next: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isSignup ? { name, email, password } : { email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "কিছু একটা ভুল হয়েছে।");
        setLoading(false);
        return;
      }
      router.push(next && next.startsWith("/") ? next : "/dashboard");
      router.refresh();
    } catch {
      setError("নেটওয়ার্ক ত্রুটি। আবার চেষ্টা করুন।");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden lg:grid-cols-2">
      {/* decorative side */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-night-950 p-10 text-white lg:flex">
        <div className="pattern-islamic-light absolute inset-0 opacity-[0.07]" />
        <div className="absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-gold-600/20 blur-3xl" />
        <div className="relative">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 text-night-950">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
              </svg>
            </span>
            <span className="text-lg font-bold text-gold-200">নূরুল কুরআন</span>
          </Link>
        </div>
        <div className="relative">
          <p className="quran-text text-5xl leading-relaxed text-gold-300" dir="rtl">
            إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ
          </p>
          <h2 className="mt-6 text-3xl font-bold leading-snug">
            আপনার পড়ার সাথী
          </h2>
          <p className="mt-3 max-w-md text-night-200">
            বুকমার্ক, স্টাডি নোট ও পড়ার অগ্রগতি — সবকিছু আপনার অ্যাকাউন্টে
            নিরাপদে সংরক্ষিত থাকবে, যেকোনো ডিভাইস থেকে।
          </p>
          <ul className="mt-8 space-y-4">
            {[
              [BookmarkIcon, "আয়াত বুকমার্ক ও নোট"],
              [HeadphonesIcon, "৩ জন বাক্যশিল্পীর তিলাওয়াত"],
              [BookIcon, "সম্পূর্ণ কুরআন + বাংলা অনুবাদ"],
            ].map(([Icon, label], i) => {
              const I = Icon as typeof BookIcon;
              return (
                <li key={i} className="flex items-center gap-3 text-sm text-night-100">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-night-800 text-gold-300 ring-1 ring-night-700">
                    <I className="h-4 w-4" />
                  </span>
                  {label as string}
                </li>
              );
            })}
          </ul>
        </div>
        <p className="relative text-xs text-night-400">
          © {new Date().getFullYear()} নূরুল কুরআন
        </p>
      </aside>

      {/* form side */}
      <div className="flex items-center justify-center bg-cream p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 text-night-950">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
              </svg>
            </span>
            <span className="text-lg font-bold text-night-900">নূরুল কুরআন</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-800">
            <SparkIcon className="h-3 w-3" /> ফ্রি অ্যাকাউন্ট
          </span>
          <h1 className="mt-4 text-3xl font-bold text-night-900">
            {isSignup ? "অ্যাকাউন্ট খুলুন" : "স্বাগতম, আবার আসুন"}
          </h1>
          <p className="mt-2 text-night-600">
            {isSignup
              ? "বুকমার্ক, নোট ও অগ্রগতি রাখতে এক মিনিটে নিবন্ধন করুন।"
              : "আপনার বুকমার্ক, নোট ও পড়ার অগ্রগতি এখানে।"}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {isSignup && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-night-700">
                  নাম
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  placeholder="আপনার নাম"
                  className="w-full rounded-xl border border-night-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200"
                />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-night-700">
                ই-মেইল
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
                placeholder="you@example.com"
                className="w-full rounded-xl border border-night-200 bg-white px-4 py-3 text-left text-sm outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-night-700">
                পাসওয়ার্ড
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                dir="ltr"
                placeholder="অন্তত ৬ অক্ষর"
                className="w-full rounded-xl border border-night-200 bg-white px-4 py-3 text-left text-sm outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={cn(
                "w-full rounded-xl bg-gradient-to-br from-night-800 to-night-950 py-3.5 text-sm font-bold text-gold-200 shadow-lg shadow-night-900/20 transition",
                "hover:from-night-700 hover:to-night-900 disabled:cursor-not-allowed disabled:opacity-60"
              )}
            >
              {loading
                ? "অপেক্ষা করুন…"
                : isSignup
                  ? "অ্যাকাউন্ট তৈরি করুন"
                  : "সাইন ইন করুন"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-night-600">
            {isSignup ? "এখনই অ্যাকাউন্ট আছে?" : "অ্যাকাউন্ট নেই?"}{" "}
            <Link
              href={isSignup ? "/auth/signin" : "/auth/signup"}
              className="font-bold text-gold-700 hover:text-gold-800 hover:underline"
            >
              {isSignup ? "সাইন ইন করুন" : "নিবন্ধন করুন"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
