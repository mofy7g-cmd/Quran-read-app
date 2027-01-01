import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { notes } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getSurahIndex } from "@/lib/quran";
import { NoteForm } from "@/components/note-form";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return { title: "নোট সম্পাদনা" };
}

export default async function EditNotePage({ params }: Props) {
  const user = await getSessionUser();
  if (!user) redirect("/auth/signin?next=/notes");
  const { id } = await params;

  const rows = await db
    .select()
    .from(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
    .limit(1);
  if (!rows.length) notFound();
  const note = rows[0];

  const surahOptions = getSurahIndex().map((s) => ({
    number: s.number,
    bengaliName: s.bengaliName,
  }));

  return (
    <NoteForm
      mode="edit"
      surahOptions={surahOptions}
      note={{
        id: note.id,
        title: note.title,
        content: note.content,
        surahNumber: note.surahNumber,
        ayahNumber: note.ayahNumber,
      }}
    />
  );
}
