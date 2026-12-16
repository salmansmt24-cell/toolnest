"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AdminSignOut() {
  const router = useRouter();
  return <button onClick={async()=>{await authClient.signOut();router.replace("/login");router.refresh();}} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold">Logout</button>;
}
