"use client";

import { useAudio } from "@/components/audio-provider";
import { QARIS, bnNum, formatTime } from "@/lib/quran";
import { cn } from "@/lib/utils";
import {
  PlayIcon,
  PauseIcon,
  NextIcon,
  PrevIcon,
  CloseIcon,
  VolumeIcon,
  RepeatIcon,
  EqualizerIcon,
} from "@/components/icons";

export function AudioBar() {
  const audio = useAudio();
  const { surah } = audio;
  if (!surah) return null;

  const pct = audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0;
  const qari = QARIS.find((q) => q.id === audio.qariId) ?? QARIS[0];

  return (
    <>
      {/* in-flow spacer so the fixed bar never covers content */}
      <div className="h-28" aria-hidden />
      <div className="animate-slide-up fixed inset-x-0 bottom-0 z-50 border-t border-gold-500/40 bg-night-950/97 text-white shadow-[0_-12px_40px_-12px_rgba(0,0,0,0.6)] backdrop-blur">
      <div className="pattern-islamic-light pointer-events-none absolute inset-0 opacity-[0.05]" />
      <div className="relative mx-auto max-w-7xl px-3 py-2.5 sm:px-6">
        {/* seek bar */}
        <div className="mb-2 flex items-center gap-3">
          <span className="w-10 text-right text-[11px] font-medium tabular-nums text-night-300">
            {formatTime(audio.currentTime)}
          </span>
          <input
            type="range"
            className="audio-range w-full"
            min={0}
            max={audio.duration || 0}
            step={0.5}
            value={audio.currentTime}
            style={{ ["--range-progress" as string]: `${pct}%` }}
            onChange={(e) => audio.seek(Number(e.target.value))}
            aria-label="সিক করুন"
          />
          <span className="w-10 text-[11px] font-medium tabular-nums text-night-300">
            {formatTime(audio.duration)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          {/* left: surah info */}
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-none sm:basis-72">
            <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-night-600 to-night-900 ring-1 ring-gold-500/50">
              <span className="text-lg font-bold text-gold-300">
                {bnNum(surah.number)}
              </span>
              {audio.playing && (
                <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-gold-400 text-night-950">
                  <EqualizerIcon playing className="h-3 w-3" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-gold-100">
                সূরা {surah.bengaliName}
              </p>
              <p className="truncate text-[11px] text-night-300">
                {surah.englishName} · {qari.bengaliName}
              </p>
            </div>
          </div>

          {/* center: controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={audio.prev}
              className="grid h-9 w-9 place-items-center rounded-full text-night-200 transition hover:bg-night-800 hover:text-white"
              aria-label="আগের সূরা"
              title="আগের সূরা"
            >
              <PrevIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => audio.skip(-15)}
              className="relative hidden h-9 w-9 place-items-center rounded-full text-night-200 transition hover:bg-night-800 hover:text-white sm:grid"
              aria-label="১৫ সেকেন্ড পেছনে"
              title="১৫ সেকেন্ড পেছনে"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="absolute -bottom-0.5 text-[7px] font-bold">১৫</span>
            </button>
            <button
              onClick={audio.toggle}
              className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-500 text-night-950 shadow-lg shadow-gold-900/40 transition hover:scale-105 hover:from-gold-200 hover:to-gold-400"
              aria-label={audio.playing ? "বিরতি" : "চলান"}
              title={audio.playing ? "বিরতি" : "চলান"}
            >
              {audio.loading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-night-950/30 border-t-night-950" />
              ) : audio.playing ? (
                <PauseIcon className="h-6 w-6" />
              ) : (
                <PlayIcon className="h-6 w-6 translate-x-0.5" />
              )}
            </button>
            <button
              onClick={() => audio.skip(15)}
              className="relative hidden h-9 w-9 place-items-center rounded-full text-night-200 transition hover:bg-night-800 hover:text-white sm:grid"
              aria-label="১৫ সেকেন্ড এগিয়ে"
              title="১৫ সেকেন্ড এগিয়ে"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="absolute -bottom-0.5 text-[7px] font-bold">১৫</span>
            </button>
            <button
              onClick={audio.next}
              className="grid h-9 w-9 place-items-center rounded-full text-night-200 transition hover:bg-night-800 hover:text-white"
              aria-label="পরের সূরা"
              title="পরের সূরা"
            >
              <NextIcon className="h-5 w-5" />
            </button>
          </div>

          {/* right: options */}
          <div className="hidden flex-1 items-center justify-end gap-2 sm:flex sm:basis-72">
            <button
              onClick={audio.cycleRate}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-bold tabular-nums transition",
                audio.rate !== 1
                  ? "bg-gold-400 text-night-950"
                  : "text-night-200 hover:bg-night-800"
              )}
              title="গতি বদলান"
            >
              {audio.rate}×
            </button>
            <div className="flex items-center gap-1.5">
              <VolumeIcon className="h-4 w-4 text-night-300" />
              <input
                type="range"
                className="audio-range w-20"
                min={0}
                max={1}
                step={0.05}
                value={audio.volume}
                style={{ ["--range-progress" as string]: `${audio.volume * 100}%` }}
                onChange={(e) => audio.setVolume(Number(e.target.value))}
                aria-label="ভলিউম"
              />
            </div>
            <button
              onClick={() => audio.setAutoAdvance(!audio.autoAdvance)}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-md transition",
                audio.autoAdvance
                  ? "bg-night-800 text-gold-300"
                  : "text-night-300 hover:bg-night-800"
              )}
              title={audio.autoAdvance ? "পরের সূরা স্বয়ংক্রিয় (চালু)" : "পরের সূরা স্বয়ংক্রিয় (বন্ধ)"}
            >
              <RepeatIcon className="h-4 w-4" />
            </button>
            <select
              value={audio.qariId}
              onChange={(e) => audio.setQari(e.target.value)}
              className="max-w-36 rounded-md border border-night-700 bg-night-900 px-2 py-1.5 text-xs font-medium text-night-100 outline-none transition hover:border-gold-500/60"
              aria-label="বাক্য বাছাই করুন"
            >
              {QARIS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.bengaliName}
                </option>
              ))}
            </select>
            <button
              onClick={audio.close}
              className="grid h-8 w-8 place-items-center rounded-md text-night-300 transition hover:bg-night-800 hover:text-white"
              aria-label="বন্ধ করুন"
              title="বন্ধ করুন"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          {/* mobile close */}
          <button
            onClick={audio.close}
            className="grid h-8 w-8 place-items-center rounded-md text-night-300 sm:hidden"
            aria-label="বন্ধ করুন"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {audio.error && (
          <p className="mt-1.5 text-center text-xs text-red-300">{audio.error}</p>
        )}
      </div>
      </div>
    </>
  );
}
