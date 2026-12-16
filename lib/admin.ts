import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  const email = (process.env.ADMIN_EMAIL || "salman.smt24@gmail.com").trim().toLowerCase();
  if (!session || session.user.email.toLowerCase() !== email || (session.user as typeof session.user & { role?: string }).role !== "admin") {
    return null;
  }
  return session;
}
