import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { bookmarks, notes, readingProgress } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import {
  getSurahMeta,
  bnNum,
  formatDate,
  type SurahMeta,
} from "@/lib/quran";
import { getSurah } from "@/lib/quran-data";
import {
  BookmarkIcon,
  NoteIcon,
  BookIcon,
  CheckIcon,
  ArrowRightIcon,
  SparkIcon,
  PlusIcon,
} from "@/components/icons";

export const metadata: Metadata = { title: "ড্যাশবোর্ড" };

type ProgressRow = {
  surahNumber: number;
  lastAyahNumber: number;
  completed: boolean;
  updatedAt: Date;
  surah: SurahMeta;
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/signin?next=/dashboard");

  const [bmRows, noteRows, prRows] = await Promise.all([
    db
      .select()
      .from(bookmarks)
      .where(eq(bookmarks.userId, user.id))
      .orderBy(desc(bookmarks.createdAt))
      .limit(5),
    db
      .select()
      .from(notes)
      .where(eq(notes.userId, user.id))
      .orderBy(desc(notes.updatedAt))
      .limit(5),
    db
      .select()
      .from(readingProgress)
      .where(eq(readingProgress.userId, user.id))
      .orderBy(desc(readingProgress.updatedAt)),
  ]);

  const [bmCount, noteCount] = await Promise.all([
    db.select({ count: bookmarks.id }).from(bookmarks).where(eq(bookmarks.userId, user.id)),
    db.select({ count: notes.id }).from(notes).where(eq(notes.userId, user.id)),
  ]);

  const progress: ProgressRow[] = prRows
    .map((p) => ({
      surahNumber: p.surahNumber,
      lastAyahNumber: p.lastAyahNumber,
      completed: p.completed,
      updatedAt: p.updatedAt,
      surah: getSurahMeta(p.surahNumber)!,
    }))
    .filter((p) => p.surah);

  const completedCount = progress.filter((p) => p.completed).length;
  const recent = progress[0] ?? null;

  const stats = [
    { label: "বুকমার্ক", value: bmCount.length, icon: BookmarkIcon, href: "/bookmarks", tone: "gold" },
    { label: "স্টাডি নোট", value: noteCount.length, icon: NoteIcon, href: "/notes", tone: "green" },
    { label: "পড়া শুরু করা সূরা", value: progress.length, icon: BookIcon, href: "/surahs", tone: "green" },
    { label: "সম্পন্ন সূরা", value: completedCount, icon: CheckIcon, href: "/surahs", tone: "gold" },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* greeting */}
      <div className="relative overflow-hidden rounded-3xl bg-night-950 p-8 text-white sm:p-10">
        <div className="pattern-islamic-light absolute inset-0 opacity-[0.07]" />
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold-600/20 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-1 text-xs font-bold text-gold-200 ring-1 ring-gold-500/30">
            <SparkIcon className="h-3 w-3" /> আমার ড্যাশবোর্ড
          </span>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            আসসালামু আলাইকুম, {user.name}
          </h1>
          <p className="mt-2 max-w-xl text-night-200">
            আপনার পড়া, বুকমার্ক ও নোটের হিসাব এখানে। আজও কুরআনের সাথে সময়
            দিন — আল্লাহ তাআলা কুরআনের প্রতি দৃষ্টি দেন।
          </p>
          {recent && (
            <Link
              href={`/surah/${recent.surahNumber}`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 px-5 py-3 text-sm font-bold text-night-950 shadow-lg shadow-gold-900/30 transition hover:from-gold-200 hover:to-gold-400"
            >
              {recent.completed ? "আবার পড়ুন" : "পড়া চালিয়ে যান"}: সূরা {recent.surah.bengaliName}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      {/* stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="card card-hover flex items-center gap-4 p-5"
          >
            <span
              className={
                "grid h-12 w-12 shrink-0 place-items-center rounded-xl " +
                (s.tone === "gold"
                  ? "bg-gold-100 text-gold-700"
                  : "bg-night-100 text-night-700")
              }
            >
              <s.icon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-2xl font-bold text-night-900">{bnNum(s.value)}</p>
              <p className="text-xs font-semibold text-night-500">{s.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* progress */}
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-night-900">পড়ার অগ্রগতি</h2>
            <Link href="/surahs" className="text-sm font-semibold text-gold-700 hover:underline">
              সব সূরা
            </Link>
          </div>
          {progress.length === 0 ? (
            <div className="card mt-4 grid place-items-center p-12 text-center">
              <BookIcon className="h-10 w-10 text-night-300" />
              <p className="mt-3 font-semibold text-night-700">এখনো কিছু পড়া শুরু করেননি</p>
              <Link
                href="/surah/1"
                className="mt-4 rounded-xl bg-night-800 px-5 py-2.5 text-sm font-bold text-gold-200 hover:bg-night-700"
              >
                সূরা ফাতিহা দিয়ে শুরু করুন
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {progress.slice(0, 8).map((p) => {
                const pct = p.completed
                  ? 100
                  : Math.min(100, Math.round((p.lastAyahNumber / p.surah.ayahCount) * 100));
                return (
                  <Link
                    key={p.surahNumber}
                    href={`/surah/${p.surahNumber}`}
                    className="card card-hover flex items-center gap-4 p-4"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night-100 text-sm font-bold text-night-800">
                      {bnNum(p.surahNumber)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-night-900">
                          সূরা {p.surah.bengaliName}
                        </p>
                        <span className="shrink-0 text-xs font-bold text-gold-700">
                          {p.completed ? "সম্পন্ন ✓" : `${bnNum(pct)}%`}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-night-100">
                        <div
                          className={
                            "h-full rounded-full " +
                            (p.completed
                              ? "bg-night-600"
                              : "bg-gradient-to-r from-gold-500 to-gold-300")
                          }
                          style={{ width: `${Math.max(pct, 2)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-night-500">
                        {p.completed
                          ? `${bnNum(p.surah.ayahCount)} আয়াত সম্পন্ন`
                          : `আয়াত ${bnNum(p.lastAyahNumber)} / ${bnNum(p.surah.ayahCount)} · ${formatDate(p.updatedAt)}`}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* recent activity */}
        <section className="space-y-8">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-night-900">সাম্প্রতিক বুকমার্ক</h2>
              <Link href="/bookmarks" className="text-sm font-semibold text-gold-700 hover:underline">
                সব
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {bmRows.length === 0 && (
                <p className="card p-4 text-sm text-night-500">এখনো বুকমার্ক নেই।</p>
              )}
              {bmRows.map((b) => {
                const s = getSurahMeta(b.surahNumber);
                const full = getSurah(b.surahNumber);
                const ayah = full?.ayahs.find((a) => a.n === b.ayahNumber);
                return (
                  <Link
                    key={b.id}
                    href={`/surah/${b.surahNumber}#ayah-${b.ayahNumber}`}
                    className="card card-hover block p-3.5"
                  >
                    <p className="text-xs font-bold text-gold-700">
                      {s?.bengaliName} · আয়াত {bnNum(b.ayahNumber)}
                    </p>
                    <p className="quran-text mt-1 truncate text-lg text-night-900" dir="rtl">
                      {ayah?.ar}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-night-900">সাম্প্রতিক নোট</h2>
              <Link href="/notes" className="text-sm font-semibold text-gold-700 hover:underline">
                সব
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {noteRows.length === 0 && (
                <p className="card p-4 text-sm text-night-500">এখনো নোট নেই।</p>
              )}
              {noteRows.map((n) => (
                <Link
                  key={n.id}
                  href={`/notes/${n.id}/edit`}
                  className="card card-hover block p-3.5"
                >
                  <p className="truncate text-sm font-bold text-night-900">{n.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-night-500">{n.content}</p>
                </Link>
              ))}
            </div>
            <Link
              href="/notes/new"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-night-300 px-4 py-2.5 text-sm font-semibold text-night-600 hover:border-gold-400 hover:text-gold-700"
            >
              <PlusIcon className="h-4 w-4" /> নতুন নোট
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
