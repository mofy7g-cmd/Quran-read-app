"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { SurahMeta } from "@/lib/quran";
import { bnNum } from "@/lib/quran";
import { SurahCard } from "@/components/surah-card";
import { useAudio } from "@/components/audio-provider";
import { cn } from "@/lib/utils";
import {
  SearchIcon,
  GridIcon,
  ListIcon,
  BookIcon,
  HeadphonesIcon,
  EqualizerIcon,
} from "@/components/icons";

type Filter = "all" | "meccan" | "medinan";
type Sort = "number" | "name" | "ayahs";

export function SurahExplorer({ surahs }: { surahs: SurahMeta[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("number");
  const [view, setView] = useState<"grid" | "list">("grid");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = surahs.filter((s) => {
      if (filter !== "all" && s.revelationType !== filter) return false;
      if (!q) return true;
      return (
        s.bengaliName.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        String(s.number) === q ||
        bnNum(s.number) === q
      );
    });
    list = [...list].sort((a, b) => {
      if (sort === "name") return a.bengaliName.localeCompare(b.bengaliName, "bn");
      if (sort === "ayahs") return b.ayahCount - a.ayahCount;
      return a.number - b.number;
    });
    return list;
  }, [surahs, query, filter, sort]);

  return (
    <div className="mt-8">
      {/* toolbar */}
      <div className="card sticky top-20 z-30 flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="সূরার নাম, নম্বর বা ইংরেজি নাম লিখুন…"
            className="w-full rounded-xl border border-night-200 bg-night-50 py-2.5 pl-10 pr-4 text-sm text-night-900 outline-none transition placeholder:text-night-400 focus:border-gold-400 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-night-200 bg-night-50 p-1">
            {(
              [
                ["all", "সব"],
                ["meccan", "মাক্কী"],
                ["medinan", "মাদানী"],
              ] as [Filter, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-bold transition",
                  filter === value
                    ? "bg-night-800 text-gold-200 shadow"
                    : "text-night-600 hover:text-night-900"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-xl border border-night-200 bg-night-50 px-3 py-2 text-xs font-bold text-night-700 outline-none transition focus:border-gold-400"
            aria-label="সাজান"
          >
            <option value="number">ক্রম: সূরা নম্বর</option>
            <option value="name">ক্রম: নাম</option>
            <option value="ayahs">ক্রম: আয়াত সংখ্যা</option>
          </select>

          <div className="flex rounded-xl border border-night-200 bg-night-50 p-1">
            <button
              onClick={() => setView("grid")}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-lg transition",
                view === "grid" ? "bg-night-800 text-gold-200" : "text-night-500"
              )}
              aria-label="গ্রিড ভিউ"
            >
              <GridIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-lg transition",
                view === "list" ? "bg-night-800 text-gold-200" : "text-night-500"
              )}
              aria-label="তালিকা ভিউ"
            >
              <ListIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-night-500">
        {bnNum(results.length)}টি সূরা পাওয়া গেছে
        {query && (
          <>
            {" "}“<span className="font-semibold text-night-800">{query}</span>” এর জন্য
          </>
        )}
      </p>

      {results.length === 0 ? (
        <div className="card mt-4 grid place-items-center p-16 text-center">
          <BookIcon className="h-10 w-10 text-night-300" />
          <p className="mt-3 font-semibold text-night-700">কোনো সূরা পাওয়া যায়নি</p>
          <p className="mt-1 text-sm text-night-500">
            অন্য নাম বা নম্বর দিয়ে আবার চেষ্টা করুন।
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((s) => (
            <SurahCard key={s.number} surah={s} />
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {results.map((s) => (
            <SurahRow key={s.number} surah={s} />
          ))}
        </div>
      )}
    </div>
  );
}

function SurahRow({ surah }: { surah: SurahMeta }) {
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
      className="card card-hover group flex items-center gap-4 p-4"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night-100 text-base font-bold text-night-800 ring-1 ring-night-200">
        {bnNum(surah.number)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <p className="quran-text truncate text-xl text-night-900" dir="rtl">
            {surah.name}
          </p>
          <p className="truncate text-sm font-semibold text-night-700">
            {surah.bengaliName}
          </p>
        </div>
        <p className="mt-0.5 truncate text-xs text-night-500">
          {surah.englishName} · {surah.englishNameTranslation}
        </p>
      </div>
      <div className="hidden items-center gap-4 text-xs font-medium text-night-600 md:flex">
        <span>{bnNum(surah.ayahCount)} আয়াত</span>
        <span>পাতা {bnNum(surah.pageStart)}</span>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-bold",
            surah.revelationType === "meccan"
              ? "bg-night-100 text-night-700"
              : "bg-gold-100 text-gold-800"
          )}
        >
          {surah.revelationType === "meccan" ? "মাক্কী" : "মাদানী"}
        </span>
      </div>
      <button
        onClick={handlePlay}
        className={cn(
          "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition",
          isPlaying
            ? "border-gold-500 bg-gold-400 text-night-950"
            : "border-night-200 bg-night-50 text-night-700 hover:border-gold-400 hover:text-gold-800"
        )}
        aria-label={isPlaying ? "বিরতি" : "বাক্য শুনুন"}
      >
        {isPlaying ? (
          <EqualizerIcon playing className="h-5 w-5" />
        ) : (
          <HeadphonesIcon className="h-5 w-5" />
        )}
      </button>
    </Link>
  );
}
