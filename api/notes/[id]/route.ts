import { db } from "@/db";
import { notes } from "@/db/schema";
import { json, readBody, requireUser, unauthorized } from "@/lib/api";
import { and, eq } from "drizzle-orm";
import { getSurahMeta } from "@/lib/quran";

async function findNote(id: string, userId: string) {
  const rows = await db
    .select()
    .from(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const { id } = await params;
  const note = await findNote(id, user.id);
  if (!note) return json({ error: "নোট পাওয়া যায়নি।" }, 404);
  return json({ note });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const { id } = await params;
  const note = await findNote(id, user.id);
  if (!note) return json({ error: "নোট পাওয়া যায়নি।" }, 404);

  const body = await readBody(req);
  const title = typeof body.title === "string" ? body.title.trim() : note.title;
  const content =
    typeof body.content === "string" ? body.content.trim() : note.content;
  const surahNumber =
    body.surahNumber === undefined
      ? note.surahNumber
      : body.surahNumber === null || body.surahNumber === ""
        ? null
        : Number(body.surahNumber);
  const ayahNumber =
    body.ayahNumber === undefined
      ? note.ayahNumber
      : body.ayahNumber === null || body.ayahNumber === ""
        ? null
        : Number(body.ayahNumber);

  if (title.length < 2) return json({ error: "শিরোনাম অন্তত ২ অক্ষরের হতে হবে।" }, 400);
  if (content.length < 2) return json({ error: "নোটের 내용 লিখুন।" }, 400);

  const [updated] = await db
    .update(notes)
    .set({
      title,
      content,
      surahNumber,
      ayahNumber: ayahNumber && ayahNumber > 0 ? ayahNumber : null,
      updatedAt: new Date(),
    })
    .where(eq(notes.id, id))
    .returning();

  return json({ note: { ...updated, surah: surahNumber ? getSurahMeta(surahNumber) : null } });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const { id } = await params;
  const deleted = await db
    .delete(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
    .returning({ id: notes.id });
  if (!deleted.length) return json({ error: "নোট পাওয়া যায়নি।" }, 404);
  return json({ ok: true });
}
