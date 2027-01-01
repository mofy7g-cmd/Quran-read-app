"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Ayah, Surah } from "@/lib/quran";
import { bnNum, arNum, getSurahMeta, QARIS } from "@/lib/quran";
import { useAudio } from "@/components/audio-provider";
import { AyahCard } from "@/components/ayah-card";
import { NoteDialog } from "@/components/note-dialog";
import { cn } from "@/lib/utils";
import {
  PlayIcon,
  PauseIcon,
  EqualizerIcon,
  BookmarkIcon,
  CheckIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BookIcon,
  HeadphonesIcon,
  SparkIcon,
} from "@/components/icons";

export function SurahReader({
  surah,
  authed,
  initialBookmarks,
  initialProgress,
}: {
  surah: Surah;
  authed: boolean;
  initialBookmarks: Record<number, string>;
  initialProgress: { lastAyahNumber: number; completed: boolean } | null;
}) {
  const router = useRouter();
  const audio = useAudio();
  const [bookmarks, setBookmarks] = useState<Record<number, string>>(initialBookmarks);
  const [progress, setProgress] = useState(
    initialProgress ?? { lastAyahNumber: 0, completed: false }
  );
  const [fontSize, setFontSize] = useState(30);
  const [showTranslation, setShowTranslation] = useState(true);
  const [noteAyah, setNoteAyah] = useState<Ayah | null>(null);
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);

  const isCurrent = audio.surah?.number === surah.number;
  const isPlaying = isCurrent && audio.playing;
  const progressPct = progress.completed
    ? 100
    : Math.min(100, Math.round((progress.lastAyahNumber / surah.ayahCount) * 100));

  const prevSurah = surah.number > 1 ? getSurahMeta(surah.number - 1) : null;
  const nextSurah = surah.number < 114 ? getSurahMeta(surah.number + 1) : null;

  function showToast(msg: string) {
    setToast({ id: Date.now(), msg });
  }
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    function handler() {
      showToast("নোট সংরক্ষিত হয়েছে");
    }
    window.addEventListener("noorul:note-saved", handler);
    return () => window.removeEventListener("noorul:note-saved", handler);
  }, []);

  function requireAuth(): boolean {
    if (authed) return true;
    router.push(`/auth/signin?next=/surah/${surah.number}`);
    showToast("বুকমার্ক ও নোট রাখতে সাইন ইন করুন");
    return false;
  }

  async function toggleBookmark(n: number) {
    if (!requireAuth()) return;
    const id = bookmarks[n];
    if (id) {
      setBookmarks((prev) => {
        const c = { ...prev };
        delete c[n];
        return c;
      });
      showToast("বুকমার্ক সরানো হয়েছে");
      try {
        await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
      } catch {
        /* ignore */
      }
    } else {
      try {
        const res = await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ surahNumber: surah.number, ayahNumber: n }),
        });
        if (res.ok) {
          const data = await res.json();
          setBookmarks((prev) => ({ ...prev, [n]: data.bookmark.id }));
          showToast("বুকমার্ক যুক্ত হয়েছে");
        } else {
          showToast("বুকমার্ক করা যায়নি");
        }
      } catch {
        showToast("নেটওয়ার্ক ত্রুটি");
      }
    }
  }

  async function markRead(n: number) {
    if (!requireAuth()) return;
    const newLast = Math.max(progress.lastAyahNumber, n);
    setProgress((prev) => ({ ...prev, lastAyahNumber: newLast }));
    showToast(`আয়াত ${bnNum(n)} পড়া হয়েছে`);
    try {
      await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ surahNumber: surah.number, lastAyahNumber: newLast }),
      });
    } catch {
      /* ignore */
    }
  }

  async function markComplete() {
    if (!requireAuth()) return;
    setProgress({ lastAyahNumber: surah.ayahCount, completed: true });
    showToast("সূরা সম্পন্ন হয়েছে — মাশাআল্লাহ!");
    try {
      await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surahNumber: surah.number,
          lastAyahNumber: surah.ayahCount,
          completed: true,
        }),
      });
    } catch {
      /* ignore */
    }
  }

  function togglePlay() {
    if (isCurrent) audio.toggle();
    else audio.playSurah(surah.number);
  }

  const bookmarkCount = Object.keys(bookmarks).length;

  return (
    <div className="pb-24">
      {/* ===== Full header ===== */}
      <section className="relative overflow-hidden bg-night-950 text-white">
        <div className="pattern-islamic-light absolute inset-0 opacity-[0.06]" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-600/20 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 pb-10 pt-8 sm:px-6">
          <Link
            href="/surahs"
            className="inline-flex items-center gap-1.5 text-sm text-night-300 transition hover:text-gold-200"
          >
            <ArrowLeftIcon className="h-4 w-4" /> সব সূরা
          </Link>

          <div className="mt-6 flex flex-col items-center text-center">
            <span className="relative grid h-24 w-24 place-items-center">
              <svg viewBox="0 0 96 96" className="absolute inset-0 h-full w-full text-gold-400">
                <path
                  fill="currentColor"
                  opacity="0.16"
                  d="M48 4l8.4 12.8 14.8-5.2 2 15.4 15.4 2-5.2 14.8L96 48l-12.6 8.4 5.2 14.8-15.4 2-2 15.4-14.8-5.2L48 96l-8.4-12.6-14.8 5.2-2-15.4-15.4-2 5.2-14.8L0 48l12.6-8.4-5.2-14.8 15.4-2 2-15.4 14.8 5.2z"
                />
                <circle cx="48" cy="48" r="30" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
              </svg>
              <span className="relative text-3xl font-bold text-gold-300">
                {bnNum(surah.number)}
              </span>
            </span>

            <h1 className="quran-text mt-4 text-5xl leading-tight text-gold-200 sm:text-6xl" dir="rtl">
              {surah.name}
            </h1>
            <p className="mt-2 text-2xl font-bold text-white">{surah.bengaliName}</p>
            <p className="mt-1 text-sm text-night-300">
              {surah.englishName} · {surah.englishNameTranslation}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-night-800 px-3 py-1.5 text-night-100 ring-1 ring-night-700">
                {bnNum(surah.ayahCount)} আয়াত
              </span>
              <span className="rounded-full bg-night-800 px-3 py-1.5 text-night-100 ring-1 ring-night-700">
                জুজ {bnNum(surah.juzStart)}–{bnNum(surah.juzEnd)}
              </span>
              <span className="rounded-full bg-night-800 px-3 py-1.5 text-night-100 ring-1 ring-night-700">
                পাতা {bnNum(surah.pageStart)}–{bnNum(surah.pageEnd)}
              </span>
              <span
                className={cn(
                  "rounded-full px-3 py-1.5 ring-1",
                  surah.revelationType === "meccan"
                    ? "bg-night-800 text-night-100 ring-night-700"
                    : "bg-gold-500/20 text-gold-200 ring-gold-500/40"
                )}
              >
                {surah.revelationType === "meccan" ? "মাক্কী সূরা" : "মাদানী সূরা"}
              </span>
            </div>

            {/* play + qari */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={togglePlay}
                className={cn(
                  "inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-bold shadow-lg transition",
                  isPlaying
                    ? "bg-gold-400 text-night-950 shadow-gold-900/30 hover:bg-gold-300"
                    : "bg-gradient-to-br from-gold-300 to-gold-500 text-night-950 shadow-gold-900/30 hover:from-gold-200 hover:to-gold-400"
                )}
              >
                {isPlaying ? (
                  <EqualizerIcon playing className="h-5 w-5" />
                ) : (
                  <PlayIcon className="h-5 w-5" />
                )}
                {isPlaying ? "বিরতি দিন" : "তিলাওয়াত শুনুন"}
              </button>
              <select
                value={audio.qariId}
                onChange={(e) => audio.setQari(e.target.value)}
                className="rounded-xl border border-night-700 bg-night-900/80 px-4 py-3.5 text-sm font-semibold text-night-100 outline-none transition hover:border-gold-500/60"
                aria-label="বাক্যশিল্পী বাছাই করুন"
              >
                {QARIS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.bengaliName}
                  </option>
                ))}
              </select>
            </div>

            {/* progress summary */}
            <div className="mt-8 w-full max-w-md rounded-2xl border border-night-800 bg-night-900/60 p-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-night-300">পড়ার অগ্রগতি</span>
                <span className="text-gold-300">{bnNum(progressPct)}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-night-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-all duration-500"
                  style={{ width: `${Math.max(progressPct, 2)}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-night-400">
                  {progress.completed
                    ? "সূরা সম্পন্ন ✓"
                    : progress.lastAyahNumber > 0
                      ? `আয়াত ${bnNum(progress.lastAyahNumber)} পর্যন্ত পড়েছেন`
                      : "এখনও শুরু করেননি"}
                </span>
                <button
                  onClick={markComplete}
                  disabled={progress.completed}
                  className="inline-flex items-center gap-1 rounded-lg bg-night-800 px-3 py-1.5 text-[11px] font-bold text-gold-200 ring-1 ring-night-700 transition hover:bg-night-700 disabled:opacity-50"
                >
                  <CheckIcon className="h-3.5 w-3.5" /> সম্পন্ন
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Sticky control bar ===== */}
      <div className="sticky top-16 z-30 border-b border-night-100 bg-white/90 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className={cn(
                "grid h-10 w-10 place-items-center rounded-full transition",
                isPlaying
                  ? "bg-gold-400 text-night-950"
                  : "bg-night-800 text-gold-200 hover:bg-night-700"
              )}
              aria-label={isPlaying ? "বিরতি" : "চলান"}
            >
              {isPlaying ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5 translate-x-px" />}
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-night-900">{surah.bengaliName}</p>
              <p className="text-[11px] text-night-500">
                {bnNum(surah.ayahCount)} আয়াত · {bnNum(bookmarkCount)} বুকমার্ক
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowTranslation((v) => !v)}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-bold transition",
                showTranslation
                  ? "bg-night-800 text-gold-200"
                  : "bg-night-100 text-night-600 hover:bg-night-200"
              )}
              title="বাংলা অনুবাদ দেখান/লুকান"
            >
              অনুবাদ
            </button>
            <div className="flex items-center rounded-lg bg-night-100">
              <button
                onClick={() => setFontSize((s) => Math.max(22, s - 2))}
                className="px-2.5 py-2 text-xs font-bold text-night-600 hover:text-night-900"
                aria-label="লেখা ছোট করুন"
              >
                আ−
              </button>
              <span className="px-1 text-[11px] font-bold tabular-nums text-night-500">
                {bnNum(fontSize)}
              </span>
              <button
                onClick={() => setFontSize((s) => Math.min(46, s + 2))}
                className="px-2.5 py-2 text-sm font-bold text-night-600 hover:text-night-900"
                aria-label="লেখা বড় করুন"
              >
                আ+
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Body ===== */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Basmala */}
        {surah.hasBasmala && (
          <div className="py-10 text-center">
            <p className="quran-text text-4xl text-gold-700 sm:text-5xl" dir="rtl">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <p className="mt-2 text-sm text-night-500">
              শুভমুখে আল্লাহর নামে যিনি পরম করুণাময়, অতি দয়ালু।
            </p>
            <div className="ornament mx-auto mt-6 max-w-xs">
              <SparkIcon className="h-4 w-4" />
            </div>
          </div>
        )}

        {/* Ayahs */}
        <div className="space-y-4">
          {surah.ayahs.map((ayah) => (
            <AyahCard
              key={ayah.n}
              surah={surah}
              ayah={ayah}
              bookmarked={!!bookmarks[ayah.n]}
              read={progress.lastAyahNumber >= ayah.n && progress.lastAyahNumber > 0}
              authed={authed}
              fontSize={fontSize}
              showTranslation={showTranslation}
              onToggleBookmark={toggleBookmark}
              onNote={(n) => setNoteAyah(ayah)}
              onMarkRead={markRead}
            />
          ))}
        </div>

        {/* end ornament */}
        <div className="py-12 text-center">
          <div className="ornament mx-auto max-w-sm">
            <BookIcon className="h-5 w-5" />
          </div>
          <p className="quran-text mt-5 text-2xl text-night-700" dir="rtl">
            صدق الله العظيم
          </p>
          <p className="mt-1 text-sm text-night-500">সত্য বলেছেন মহান আল্লাহ</p>
        </div>

        {/* prev / next */}
        <div className="grid gap-4 pb-8 sm:grid-cols-2">
          {prevSurah ? (
            <Link href={`/surah/${prevSurah.number}`} className="card card-hover group flex items-center gap-3 p-4">
              <ArrowRightIcon className="h-5 w-5 shrink-0 text-gold-600 transition group-hover:-translate-x-1" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-night-400">আগের সূরা</p>
                <p className="truncate text-sm font-bold text-night-900">{prevSurah.bengaliName}</p>
                <p className="quran-text truncate text-base text-night-600" dir="rtl">{prevSurah.name}</p>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {nextSurah && (
            <Link href={`/surah/${nextSurah.number}`} className="card card-hover group flex items-center justify-end gap-3 p-4 text-right">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-night-400">পরের সূরা</p>
                <p className="truncate text-sm font-bold text-night-900">{nextSurah.bengaliName}</p>
                <p className="quran-text truncate text-base text-night-600" dir="rtl">{nextSurah.name}</p>
              </div>
              <ArrowLeftIcon className="h-5 w-5 shrink-0 text-gold-600 transition group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>

      {/* Note dialog */}
      <NoteDialog ayah={noteAyah} surah={surah} onClose={() => setNoteAyah(null)} />

      {/* Toast */}
      {toast && (
        <div
          key={toast.id}
          className="animate-fade-up fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-gold-500/40 bg-night-900 px-5 py-3 text-sm font-semibold text-gold-100 shadow-2xl"
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
