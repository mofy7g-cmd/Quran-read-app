"use client";

import type { Ayah, SurahMeta } from "@/lib/quran";
import { bnNum } from "@/lib/quran";
import { cn } from "@/lib/utils";
import {
  BookmarkIcon,
  NoteIcon,
  CheckIcon,
  SajdaIcon,
} from "@/components/icons";

export function AyahCard({
  surah,
  ayah,
  bookmarked,
  read,
  authed,
  fontSize,
  showTranslation,
  onToggleBookmark,
  onNote,
  onMarkRead,
}: {
  surah: SurahMeta;
  ayah: Ayah;
  bookmarked: boolean;
  read: boolean;
  authed: boolean;
  fontSize: number;
  showTranslation: boolean;
  onToggleBookmark: (n: number) => void;
  onNote: (n: number) => void;
  onMarkRead: (n: number) => void;
}) {
  return (
    <article
      id={`ayah-${ayah.n}`}
      className={cn(
        "card group relative scroll-mt-40 p-5 transition-colors sm:p-6",
        bookmarked && "border-gold-300 bg-gold-100/30",
        read && "bg-night-50/60"
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-night-400">
            আয়াত {bnNum(ayah.n)}
          </span>
          {ayah.sajda && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-800">
              <SajdaIcon className="h-3 w-3" /> সাজদা
            </span>
          )}
          {read && (
            <span className="inline-flex items-center gap-1 rounded-full bg-night-100 px-2 py-0.5 text-[10px] font-bold text-night-700">
              <CheckIcon className="h-3 w-3" /> পড়া হয়েছে
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onMarkRead(ayah.n)}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-lg transition",
              read
                ? "bg-night-600 text-white"
                : "text-night-400 hover:bg-night-100 hover:text-night-700"
            )}
            title={read ? "পড়া হয়েছে" : "পড়া হয়েছে চিহ্নিত করুন"}
            aria-label="পড়া হয়েছে চিহ্নিত করুন"
          >
            <CheckIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => onNote(ayah.n)}
            className="grid h-8 w-8 place-items-center rounded-lg text-night-400 transition hover:bg-night-100 hover:text-night-700"
            title="নোট যুক্ত করুন"
            aria-label="নোট যুক্ত করুন"
          >
            <NoteIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => onToggleBookmark(ayah.n)}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-lg transition",
              bookmarked
                ? "bg-gold-400 text-night-950 shadow-sm shadow-gold-500/30"
                : "text-night-400 hover:bg-gold-100 hover:text-gold-700"
            )}
            title={bookmarked ? "বুকমার্ক সরান" : "বুকমার্ক করুন"}
            aria-label={bookmarked ? "বুকমার্ক সরান" : "বুকমার্ক করুন"}
          >
            <BookmarkIcon filled={bookmarked} className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p
        className="quran-text text-night-900"
        style={{ fontSize: `${fontSize}px` }}
        dir="rtl"
        lang="ar"
      >
        {ayah.ar}
        <span
          className="mx-2 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold-400/70 bg-gold-100/60 align-middle text-[13px] font-bold text-gold-800"
          style={{ fontSize: "13px" }}
        >
          {bnNum(ayah.n)}
        </span>
      </p>

      {showTranslation && (
        <div className="mt-4 border-t border-night-100 pt-3">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gold-700">
            বাংলা অনুবাদ
          </p>
          <p className="text-[15px] leading-relaxed text-night-700">{ayah.bn}</p>
        </div>
      )}
      <span className="sr-only">{surah.bengaliName}</span>
    </article>
  );
}
