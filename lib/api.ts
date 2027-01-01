import { getSessionUser, type SessionUser } from "@/lib/auth";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

export async function requireUser(): Promise<SessionUser | null> {
  return getSessionUser();
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (body && typeof body === "object") return body as Record<string, unknown>;
    return {};
  } catch {
    return {};
  }
}

export function unauthorized(): Response {
  return json({ error: "সাইন ইন প্রয়োজন।" }, 401);
}
