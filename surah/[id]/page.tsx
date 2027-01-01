import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSurah } from "@/lib/quran-data";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { bookmarks, readingProgress } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { SurahReader } from "@/components/surah-reader";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const surah = getSurah(Number(id));
  if (!surah) return { title: "সূরা পাওয়া যায়নি" };
  return {
    title: `সূরা ${surah.bengaliName}`,
    description: `সূরা ${surah.bengaliName} (${surah.englishName}) — আরবি পাঠ, বাংলা অনুবাদ, মুখতাব বাক্য, বুকমার্ক ও নোট। ${surah.ayahCount}টি আয়াত।`,
  };
}

export default async function SurahPage({ params }: Props) {
  const { id } = await params;
  const number = Number(id);
  const surah = getSurah(number);
  if (!surah || !Number.isInteger(number) || number < 1 || number > 114) {
    notFound();
  }

  const user = await getSessionUser();
  let initialBookmarks: Record<number, string> = {};
  let initialProgress: { lastAyahNumber: number; completed: boolean } | null = null;

  if (user) {
    const [bmRows, prRows] = await Promise.all([
      db
        .select()
        .from(bookmarks)
        .where(
          and(
            eq(bookmarks.userId, user.id),
            eq(bookmarks.surahNumber, number)
          )
        ),
      db
        .select()
        .from(readingProgress)
        .where(
          and(
            eq(readingProgress.userId, user.id),
            eq(readingProgress.surahNumber, number)
          )
        )
        .limit(1),
    ]);
    initialBookmarks = Object.fromEntries(
      bmRows.map((b) => [b.ayahNumber, b.id])
    );
    if (prRows.length) {
      initialProgress = {
        lastAyahNumber: prRows[0].lastAyahNumber,
        completed: prRows[0].completed,
      };
    }
  }

  return (
    <SurahReader
      surah={surah}
      authed={!!user}
      initialBookmarks={initialBookmarks}
      initialProgress={initialProgress}
    />
  );
}
