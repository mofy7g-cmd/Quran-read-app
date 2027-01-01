import { db } from "@/db";
import { bookmarks } from "@/db/schema";
import { json, readBody, requireUser, unauthorized } from "@/lib/api";
import { and, desc, eq } from "drizzle-orm";
import { getSurahMeta } from "@/lib/quran";

export async function GET() {
  const user = await requireUser();
  if (!user) return unauthorized();
  const rows = await db
    .select()
    .from(bookmarks)
    .where(eq(bookmarks.userId, user.id))
    .orderBy(desc(bookmarks.createdAt));
  const data = rows.map((b) => ({
    ...b,
    surah: getSurahMeta(b.surahNumber),
  }));
  return json({ bookmarks: data });
}

export async function POST(req: Request) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const body = await readBody(req);
  const surahNumber = Number(body.surahNumber);
  const ayahNumber = Number(body.ayahNumber);
  const note = typeof body.note === "string" ? body.note.trim() : null;

  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114)
    return json({ error: "ভুল সূরা নম্বর।" }, 400);
  if (!Number.isInteger(ayahNumber) || ayahNumber < 1)
    return json({ error: "ভুল আয়াত নম্বর।" }, 400);

  const existing = await db
    .select()
    .from(bookmarks)
    .where(
      and(
        eq(bookmarks.userId, user.id),
        eq(bookmarks.surahNumber, surahNumber),
        eq(bookmarks.ayahNumber, ayahNumber)
      )
    )
    .limit(1);

  if (existing.length) {
    const [updated] = await db
      .update(bookmarks)
      .set({ note })
      .where(eq(bookmarks.id, existing[0].id))
      .returning();
    return json({ bookmark: updated, created: false });
  }

  const [created] = await db
    .insert(bookmarks)
    .values({ userId: user.id, surahNumber, ayahNumber, note })
    .returning();
  return json({ bookmark: created, created: true }, 201);
}
