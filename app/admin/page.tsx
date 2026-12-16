import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { tools, categories } from "@/lib/tools";
import AdminSignOut from "@/components/AdminSignOut";
import AdminToolsManager from "@/components/AdminToolsManager";
import AdminAnalytics from "@/components/AdminAnalytics";
import AdminFeedbackManager from "@/components/AdminFeedbackManager";
import AdminAdsManager from "@/components/AdminAdsManager";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const adminEmail = (process.env.ADMIN_EMAIL || "salman.smt24@gmail.com").toLowerCase();
  if (!session || session.user.email.toLowerCase() !== adminEmail || (session.user as typeof session.user & {role?: string}).role !== "admin") {
    redirect("/login?callbackURL=%2Fadmin");
  }

  return (
    <main className="max-w-6xl mx-auto px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm text-blue-600 font-bold">TOOLNEST CONTROL PANEL</p><h1 className="text-3xl font-black mt-2">Admin Dashboard</h1><p className="text-sm text-slate-500 mt-2">স্বাগতম, {session.user.name || session.user.email}</p></div>
        <AdminSignOut />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-9">
        {[["বিদ্যমান টুল",tools.length],["ক্যাটাগরি",categories.length],["Admin Account",1],["Database","Connected"]].map(([label,value])=><div className="panel p-5" key={label}><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-black mt-2">{value}</p></div>)}
      </div>
      <AdminAnalytics />
      <AdminFeedbackManager />
      <AdminAdsManager />
      <AdminToolsManager />
      <section className="panel p-6 mt-8">
        <h2 className="text-xl font-bold">ক্যাটাগরি ব্যবস্থাপনা</h2>
        <p className="text-sm text-slate-500 mt-1">বর্তমানে প্রাথমিক ক্যাটাগরিগুলো Database-এ সংরক্ষিত। নাম/বিবরণ পরিবর্তনের API প্রস্তুত; Dashboard UI পরবর্তী ধাপে যুক্ত হবে।</p>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map(c=><div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4" key={c.slug}><p className="font-bold">{c.name}</p><p className="text-xs text-slate-500 mt-1">{c.slug}</p></div>)}
        </div>
      </section>
    </main>
  );
}
