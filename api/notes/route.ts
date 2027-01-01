import { db } from "@/db";
import { notes } from "@/db/schema";
import { json, readBody, requireUser, unauthorized } from "@/lib/api";
import { desc, eq } from "drizzle-orm";
import { getSurahMeta } from "@/lib/quran";

export async function GET(req: Request) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.userId, user.id))
    .orderBy(desc(notes.updatedAt));

  const filtered = q
    ? rows.filter(
        (n) =>
          n.title.toLowerCase().includes(q.toLowerCase()) ||
          n.content.toLowerCase().includes(q.toLowerCase())
      )
    : rows;

  const data = filtered.map((n) => ({
    ...n,
    surah: n.surahNumber ? getSurahMeta(n.surahNumber) : null,
  }));
  return json({ notes: data });
}

export async function POST(req: Request) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const body = await readBody(req);
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const surahNumber =
    body.surahNumber === null || body.surahNumber === undefined || body.surahNumber === ""
      ? null
      : Number(body.surahNumber);
  const ayahNumber =
    body.ayahNumber === null || body.ayahNumber === undefined || body.ayahNumber === ""
      ? null
      : Number(body.ayahNumber);

  if (title.length < 2) return json({ error: "শিরোনাম অন্তত ২ অক্ষরের হতে হবে।" }, 400);
  if (content.length < 2) return json({ error: "নোটের 내용 লিখুন।" }, 400);
  if (
    surahNumber !== null &&
    (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114)
  )
    return json({ error: "ভুল সূরা নম্বর।" }, 400);

  const [created] = await db
    .insert(notes)
    .values({
      userId: user.id,
      title,
      content,
      surahNumber,
      ayahNumber: ayahNumber && ayahNumber > 0 ? ayahNumber : null,
    })
    .returning();
  return json({ note: created }, 201);
}
