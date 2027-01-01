import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getSurahIndex } from "@/lib/quran";
import { NoteForm } from "@/components/note-form";

export const metadata: Metadata = { title: "নতুন নোট" };

export default async function NewNotePage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/signin?next=/notes/new");
  const surahOptions = getSurahIndex().map((s) => ({
    number: s.number,
    bengaliName: s.bengaliName,
  }));
  return <NoteForm mode="new" surahOptions={surahOptions} />;
}
