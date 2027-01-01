import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, createUser } from "@/lib/auth";
import { json, readBody } from "@/lib/api";
import { isValidEmail } from "@/lib/utils";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  const body = await readBody(req);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 2) return json({ error: "অন্তত ২ অক্ষরের নাম দিন।" }, 400);
  if (!isValidEmail(email)) return json({ error: "সঠিক ই-মেইল দিন।" }, 400);
  if (password.length < 6)
    return json({ error: "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।" }, 400);

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);
  if (existing.length)
    return json({ error: "এই ই-মেইলে একটি অ্যাকাউন্ট আছে। সাইন ইন করুন।" }, 409);

  const user = await createUser(name, email, password);
  await createSession(user.id);
  return json({ user: { id: user.id, name: user.name, email: user.email } }, 201);
}
