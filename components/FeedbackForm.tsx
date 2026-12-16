"use client";

import { useState, type FormEvent } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export default function FeedbackForm() {
  const [type, setType] = useState("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, message, email, website, page_url: window.location.pathname }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Feedback could not be sent.");
      setSent(true); setMessage(""); setEmail("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Feedback could not be sent."); }
    finally { setBusy(false); }
  }

  if (sent) return <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100"><CheckCircle2 size={24}/><h2 className="mt-3 text-xl font-bold">Thanks for your feedback!</h2><p className="mt-2 text-sm">Your message has been sent to the ToolNest team.</p><button type="button" onClick={()=>setSent(false)} className="mt-4 text-sm font-bold underline">Send another message</button></div>;

  return <form onSubmit={submit} className="panel mt-8 space-y-4">
    <div><h2 className="text-xl font-bold">Send feedback</h2><p className="mt-1 text-sm text-slate-500">Report a bug, suggest a tool or tell us what could be better.</p></div>
    <label className="block text-sm font-semibold">Feedback type<select className="field mt-1" value={type} onChange={e=>setType(e.target.value)}><option value="general">General feedback</option><option value="bug">Report a bug</option><option value="suggestion">Suggest a feature</option></select></label>
    <label className="block text-sm font-semibold">Message<textarea required minLength={10} maxLength={2000} rows={5} className="field mt-1" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Tell us what happened or what you would like to see…"/></label>
    <label className="block text-sm font-semibold">Email (optional)<input type="email" maxLength={254} className="field mt-1" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
    <div className="hidden" aria-hidden="true"><label>Leave this field empty<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>
    {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
    <button className="btn inline-flex items-center gap-2" disabled={busy}><Send size={16}/>{busy?"Sending…":"Send feedback"}</button>
    <p className="text-xs text-slate-500">Your message is stored for support and product improvement. Email is optional.</p>
  </form>;
}
