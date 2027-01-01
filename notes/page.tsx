import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { notes } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSurahMeta, type SurahMeta } from "@/lib/quran";
import { NotesClient, type NoteItem } from "@/components/notes-client";

export const metadata: Metadata = { title: "স্টাডি নোট" };

export default async function NotesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/signin?next=/notes");

  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.userId, user.id))
    .orderBy(desc(notes.updatedAt));

  const items: NoteItem[] = rows.map((n) => ({
    id: n.id,
    title: n.title,
    content: n.content,
    surahNumber: n.surahNumber,
    ayahNumber: n.ayahNumber,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
    surah: n.surahNumber ? getSurahMeta(n.surahNumber) : null,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
            অধ্যয়ন
          </p>
          <h1 className="mt-2 text-4xl font-bold text-night-900">স্টাডি নোট</h1>
          <p className="mt-3 max-w-xl text-night-600">
            তাফসির, শিক্ষা, প্রশ্ন ও আপনার ধারণা — সব লিখে রাখুন এবং সূরার সঙ্গে
            যুক্ত করুন।
          </p>
        </div>
        <Link
          href="/notes/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-night-800 to-night-950 px-5 py-3 text-sm font-bold text-gold-200 shadow-lg shadow-night-900/20 transition hover:from-night-700 hover:to-night-900"
        >
          <span className="text-lg leading-none">+</span> নতুন নোট
        </Link>
      </div>

      <NotesClient notes={items} />
    </div>
  );
}
