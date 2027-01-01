import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "নিবন্ধন" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function SignupPage({ searchParams }: Props) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const sp = await searchParams;
  const next = typeof sp?.next === "string" ? sp.next : "/dashboard";
  return <AuthForm mode="signup" next={next} />;
}
