import { db } from "@/db";
import { bookmarks } from "@/db/schema";
import { json, readBody, requireUser, unauthorized } from "@/lib/api";
import { and, eq } from "drizzle-orm";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const { id } = await params;
  const body = await readBody(req);
  const note = typeof body.note === "string" ? body.note.trim() : null;

  const [updated] = await db
    .update(bookmarks)
    .set({ note })
    .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, user.id)))
    .returning();

  if (!updated) return json({ error: "বুকমার্ক পাওয়া যায়নি।" }, 404);
  return json({ bookmark: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const { id } = await params;
  const deleted = await db
    .delete(bookmarks)
    .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, user.id)))
    .returning({ id: bookmarks.id });
  if (!deleted.length) return json({ error: "বুকমার্ক পাওয়া যায়নি।" }, 404);
  return json({ ok: true });
}
