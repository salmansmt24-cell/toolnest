"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [callbackURL, setCallbackURL] = useState("/admin");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("salman.smt24@gmail.com");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("ToolNest Admin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { const requested = new URLSearchParams(window.location.search).get("callbackURL"); if (requested?.startsWith("/") && !requested.startsWith("//")) setCallbackURL(requested); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = mode === "login"
        ? await authClient.signIn.email({ email, password, callbackURL })
        : await authClient.signUp.email({ name, email, password, callbackURL });
      if (result.error) throw new Error(result.error.message || "Authentication failed.");
      router.push(callbackURL);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "কোনো সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin() {
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signIn.social({ provider: "google", callbackURL });
      if (result.error) throw new Error(result.error.message || "Google login is not configured.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Login এখনো প্রস্তুত নয়।");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[70vh] grid place-items-center px-5 py-16">
      <section className="panel w-full max-w-md p-7 sm:p-9">
        <Link href="/" className="text-sm font-bold text-blue-600">← ToolNest</Link>
        <h1 className="text-3xl font-black mt-5">Admin {mode === "login" ? "Login" : "Registration"}</h1>
        <p className="text-sm text-slate-500 mt-2">শুধু অনুমোদিত Admin Email দিয়ে প্রবেশ করা যাবে।</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {mode === "register" && <label className="block text-sm font-semibold">নাম<input required value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3" /></label>}
          <label className="block text-sm font-semibold">Admin Email<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3" /></label>
          <label className="block text-sm font-semibold">Password<input required type="password" minLength={12} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3" placeholder="কমপক্ষে ১২ অক্ষর" /></label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold py-3">{busy ? "অপেক্ষা করুন..." : mode === "login" ? "Login" : "Admin Account তৈরি করুন"}</button>
        </form>
        <div className="relative my-5 text-center text-xs text-slate-400"><span className="bg-white dark:bg-slate-900 px-3">অথবা</span></div>
        <button disabled={busy} onClick={googleLogin} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 py-3 font-semibold disabled:opacity-60">Google দিয়ে Login</button>
        <button onClick={()=>{setMode(mode === "login" ? "register" : "login");setError("");}} className="w-full mt-5 text-sm text-blue-600 font-semibold">{mode === "login" ? "প্রথমবার? Admin Account তৈরি করুন" : "আগে Account আছে? Login করুন"}</button>
        <p className="text-xs text-slate-400 mt-5 leading-5">নিরাপত্তার জন্য শুধুমাত্র নির্ধারিত Admin Email নিবন্ধন করতে পারবে। Google Login চালু করতে Google OAuth Credentials প্রয়োজন।</p>
      </section>
    </main>
  );
}
