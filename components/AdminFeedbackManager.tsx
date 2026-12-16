"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

type Item = { id: number; type: string; message: string; email: string | null; page_url: string | null; status: string; created_at: string };

export default function AdminFeedbackManager() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() {
    setLoading(true); setError("");
    try { const response = await fetch("/api/admin/feedback", { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Feedback unavailable"); setItems(data.feedback || []); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Feedback unavailable"); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function update(id: number, status: string) {
    setError("");
    try { const response = await fetch("/api/admin/feedback", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Update failed"); setItems(current => current.map(item => item.id === id ? { ...item, status } : item)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Update failed"); }
  }
  return <section className="panel mt-8">
    <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">User Feedback</h2><p className="mt-1 text-sm text-slate-500">Review and update incoming feedback.</p></div><button type="button" onClick={() => void load()} className="rounded-lg border p-2" aria-label="Refresh feedback"><RefreshCw size={17}/></button></div>
    {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
    {loading ? <p className="py-6 text-sm text-slate-500">Loading feedback…</p> : !items.length ? <p className="py-6 text-sm text-slate-500">No feedback received yet.</p> : <div className="mt-4 space-y-3">{items.map(item=><article key={item.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{item.type} · #{item.id}</p><p className="mt-2 whitespace-pre-wrap text-sm">{item.message}</p><p className="mt-2 text-xs text-slate-500">{item.email || "No email"} · {item.page_url || "No page"} · {new Date(item.created_at).toLocaleString()}</p></div><select aria-label={"Feedback status "+item.id} className="field w-auto min-w-32 text-sm" value={item.status} onChange={event=>void update(item.id,event.target.value)}><option value="new">New</option><option value="reviewed">Reviewed</option><option value="resolved">Resolved</option><option value="spam">Spam</option></select></div></article>)}</div>}
  </section>;
}
