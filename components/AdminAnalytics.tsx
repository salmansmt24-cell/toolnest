"use client";

import { useEffect, useState } from "react";
import { RefreshCw, TrendingUp, Activity, MousePointerClick } from "lucide-react";

type Analytics = { summary: { total_events: number; events_7d: number; opens_7d: number }; popular: { tool_slug: string; opens: number }[]; feedback: { status: string; count: number }[] };

export default function AdminAnalytics() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError("");
    try { const response = await fetch("/api/admin/analytics", { cache: "no-store" }); const json = await response.json(); if (!response.ok) throw new Error(json.error || "Analytics unavailable"); setData(json); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Analytics unavailable"); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  return <section className="panel mt-8 space-y-5">
    <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Usage Analytics</h2><p className="mt-1 text-sm text-slate-500">Anonymous tool-open events; no visitor names, emails or IP addresses are stored.</p></div><button type="button" onClick={() => void load()} className="rounded-lg border p-2" aria-label="Refresh analytics"><RefreshCw size={17}/></button></div>
    {loading ? <p className="py-6 text-sm text-slate-500">Loading analytics…</p> : error ? <p role="alert" className="text-sm text-red-600">{error}</p> : data && <>
      <div className="grid gap-3 sm:grid-cols-3">{[[Activity,"All events",data.summary.total_events],[TrendingUp,"Events · 7 days",data.summary.events_7d],[MousePointerClick,"Tool opens · 7 days",data.summary.opens_7d]].map(([Icon,label,value])=>{const I=Icon as typeof Activity;return <div key={String(label)} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><I size={18} className="text-emerald-700"/><p className="mt-3 text-xs text-slate-500">{String(label)}</p><p className="mt-1 text-2xl font-black tabular-nums">{Number(value).toLocaleString()}</p></div>})}</div>
      <div><h3 className="mb-3 font-bold">Most-used tools · last 30 days</h3>{data.popular.length ? <div className="divide-y divide-slate-200 dark:divide-slate-700">{data.popular.map((item,index)=><div key={item.tool_slug} className="flex items-center justify-between gap-3 py-3 text-sm"><span><span className="mr-3 text-slate-400">{index+1}.</span><b>{item.tool_slug}</b></span><span className="font-semibold tabular-nums">{item.opens.toLocaleString()} opens</span></div>)}</div> : <p className="text-sm text-slate-500">No usage data yet. Tool opens will appear here as visitors use the site.</p>}</div>
      <div><h3 className="mb-2 font-bold">Feedback status</h3><div className="flex flex-wrap gap-2">{data.feedback.map(item=><span key={item.status} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold dark:bg-slate-800">{item.status}: {item.count}</span>)}</div></div>
    </>}
  </section>;
}
