import { db } from "@/db";
import { readingProgress } from "@/db/schema";
import { json, readBody, requireUser, unauthorized } from "@/lib/api";
import { and, eq } from "drizzle-orm";

export async function GET() {
  const user = await requireUser();
  if (!user) return unauthorized();
  const rows = await db
    .select()
    .from(readingProgress)
    .where(eq(readingProgress.userId, user.id));
  return json({ progress: rows });
}

export async function PUT(req: Request) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const body = await readBody(req);
  const surahNumber = Number(body.surahNumber);
  const lastAyahNumber = Number(body.lastAyahNumber);
  const completed = Boolean(body.completed);

  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114)
    return json({ error: "ভুল সূরা নম্বর।" }, 400);
  if (!Number.isInteger(lastAyahNumber) || lastAyahNumber < 0)
    return json({ error: "ভুল আয়াত নম্বর।" }, 400);

  const existing = await db
    .select()
    .from(readingProgress)
    .where(
      and(
        eq(readingProgress.userId, user.id),
        eq(readingProgress.surahNumber, surahNumber)
      )
    )
    .limit(1);

  let row;
  if (existing.length) {
    [row] = await db
      .update(readingProgress)
      .set({
        lastAyahNumber: Math.max(existing[0].lastAyahNumber, lastAyahNumber),
        completed: completed || existing[0].completed,
        updatedAt: new Date(),
      })
      .where(eq(readingProgress.id, existing[0].id))
      .returning();
  } else {
    [row] = await db
      .insert(readingProgress)
      .values({ userId: user.id, surahNumber, lastAyahNumber, completed })
      .returning();
  }
  return json({ progress: row });
}
