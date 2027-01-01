"use client";

import Link from "next/link";
import type { SurahMeta } from "@/lib/quran";
import { bnNum, arNum } from "@/lib/quran";
import { useAudio } from "@/components/audio-provider";
import { cn } from "@/lib/utils";
import { HeadphonesIcon, BookIcon, EqualizerIcon } from "@/components/icons";

export function SurahCard({
  surah,
  compact = false,
}: {
  surah: SurahMeta;
  compact?: boolean;
}) {
  const audio = useAudio();
  const isCurrent = audio.surah?.number === surah.number;
  const isPlaying = isCurrent && audio.playing;

  function handlePlay(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isCurrent) audio.toggle();
    else audio.playSurah(surah.number);
  }

  return (
    <Link
      href={`/surah/${surah.number}`}
      className={cn(
        "card card-hover group relative flex flex-col overflow-hidden",
        compact && "p-4"
      )}
    >
      <div className="pattern-islamic pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full opacity-[0.06] transition-opacity group-hover:opacity-[0.12]" />
      <div className={cn("relative flex items-start justify-between gap-3", compact ? "" : "p-5 pb-0")}>
        <div className="flex items-center gap-3">
          <span className="relative grid h-12 w-12 shrink-0 place-items-center">
            <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full text-gold-400">
              <path
                fill="currentColor"
                opacity="0.18"
                d="M24 2l4.2 6.4 7.4-2.6 1 7.7 7.7 1-2.6 7.4L48 24l-6.3 4.2 2.6 7.4-7.7 1-1 7.7-7.4-2.6L24 48l-4.2-6.3-7.4 2.6-1-7.7-7.7-1 2.6-7.4L0 24l6.3-4.2-2.6-7.4 7.7-1 1-7.7 7.4 2.6z"
              />
              <circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            </svg>
            <span className="relative text-lg font-bold text-night-800">
              {bnNum(surah.number)}
            </span>
          </span>
          <div>
            <p className="quran-text text-2xl leading-snug text-night-900" dir="rtl">
              {surah.name}
            </p>
            <p className="text-sm font-semibold text-night-600">
              {surah.bengaliName}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
            surah.revelationType === "meccan"
              ? "bg-night-100 text-night-700"
              : "bg-gold-100 text-gold-800"
          )}
        >
          {surah.revelationType === "meccan" ? "মাক্কী" : "মাদানী"}
        </span>
      </div>

      <div className={cn("relative mt-3 flex items-end justify-between gap-2", compact ? "px-4 pb-4" : "p-5 pt-3")}>
        <div className="min-w-0">
          <p className="truncate text-xs text-night-500">
            {surah.englishName} · {surah.englishNameTranslation}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-night-600">
            <span className="flex items-center gap-1">
              <BookIcon className="h-3.5 w-3.5 text-gold-600" />
              {bnNum(surah.ayahCount)} আয়াত
            </span>
            <span>পাতা {bnNum(surah.pageStart)}–{bnNum(surah.pageEnd)}</span>
            <span>জুজ {bnNum(surah.juzStart)}</span>
          </div>
        </div>
        <button
          onClick={handlePlay}
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all",
            isPlaying
              ? "border-gold-500 bg-gold-400 text-night-950 shadow-md shadow-gold-500/30"
              : "border-night-200 bg-night-50 text-night-700 hover:border-gold-400 hover:bg-gold-100 hover:text-gold-800"
          )}
          aria-label={isPlaying ? "বিরতি" : "বাক্য শুনুন"}
          title={isPlaying ? "বিরতি" : "বাক্য শুনুন"}
        >
          {isPlaying ? (
            <EqualizerIcon playing className="h-5 w-5" />
          ) : (
            <HeadphonesIcon className="h-5 w-5" />
          )}
        </button>
      </div>
      <span className="sr-only">{arNum(surah.number)}</span>
    </Link>
  );
}
