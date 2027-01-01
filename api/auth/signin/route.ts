import { authenticate, createSession } from "@/lib/auth";
import { json, readBody } from "@/lib/api";

export async function POST(req: Request) {
  const body = await readBody(req);
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password)
    return json({ error: "ই-মেইল ও পাসওয়ার্ড দিন।" }, 400);

  const user = await authenticate(email, password);
  if (!user)
    return json({ error: "ই-মেইল বা পাসওয়ার্ড ভুল।" }, 401);

  await createSession(user.id);
  return json({ user: { id: user.id, name: user.name, email: user.email } });
}
