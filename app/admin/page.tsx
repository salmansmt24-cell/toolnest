import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { tools, categories } from "@/lib/tools";
import AdminSignOut from "@/components/AdminSignOut";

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
        {[["মোট টুল",tools.length],["ক্যাটাগরি",categories.length],["Admin Account",1],["Database","Connected"]].map(([label,value])=><div className="panel p-5" key={label}><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-black mt-2">{value}</p></div>)}
      </div>
      <section className="panel p-6 mt-8">
        <h2 className="text-xl font-bold">টুল তালিকা</h2>
        <p className="text-sm text-slate-500 mt-1">বর্তমানে টুলগুলো কোডে সংরক্ষিত। পরবর্তী ধাপে নিরাপদ Database CRUD ব্যবস্থায় স্থানান্তর করা হবে।</p>
        <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-700">
          {tools.map(tool=><div key={tool.slug} className="py-3 flex flex-wrap justify-between gap-2"><span className="font-semibold">{tool.name}</span><span className="text-sm text-slate-500">{tool.category} · /tools/{tool.slug}</span></div>)}
        </div>
      </section>
      <p className="text-xs text-slate-400 mt-6">Admin access is restricted to the configured administrator email. Public users cannot register.</p>
    </main>
  );
}
