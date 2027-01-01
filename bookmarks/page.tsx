import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { bookmarks } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSurahMeta, type SurahMeta } from "@/lib/quran";
import { getSurah } from "@/lib/quran-data";
import { BookmarksClient, type BookmarkItem } from "@/components/bookmarks-client";

export const metadata: Metadata = { title: "বুকমার্ক" };

export default async function BookmarksPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/signin?next=/bookmarks");

  const rows = await db
    .select()
    .from(bookmarks)
    .where(eq(bookmarks.userId, user.id))
    .orderBy(desc(bookmarks.createdAt));

  const items: BookmarkItem[] = rows.map((b) => {
    const surah = getSurahMeta(b.surahNumber);
    const full = getSurah(b.surahNumber);
    const ayah = full?.ayahs.find((a) => a.n === b.ayahNumber);
    return {
      id: b.id,
      surahNumber: b.surahNumber,
      ayahNumber: b.ayahNumber,
      note: b.note,
      createdAt: b.createdAt,
      surah: surah as SurahMeta,
      arabic: ayah?.ar ?? "",
      bengali: ayah?.bn ?? "",
    };
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
            আমার সংরক্ষণ
          </p>
          <h1 className="mt-2 text-4xl font-bold text-night-900">বুকমার্ক</h1>
          <p className="mt-3 text-night-600">
            আপনার পছন্দের আয়াতগুলো এখানে। নোট যুক্ত করুন, সম্পাদনা করুন বা মুছে
            ফেলুন।
          </p>
        </div>
        <Link
          href="/surahs"
          className="inline-flex items-center gap-2 rounded-xl bg-night-800 px-5 py-3 text-sm font-bold text-gold-200 transition hover:bg-night-700"
        >
          নতুন বুকমার্ক যুক্ত করুন
        </Link>
      </div>

      <BookmarksClient bookmarks={items} />
    </div>
  );
}
