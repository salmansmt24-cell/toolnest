"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, RefreshCw, Save } from "lucide-react";

type Slot = { id: string; name: string; provider: string; placement: string; code: string; enabled: boolean };
const placements = ["header", "tools-top", "tool-bottom", "footer"];

export default function AdminAdsManager() {
  const [items, setItems] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  const [draft, setDraft] = useState({ id: "", name: "", provider: "custom", placement: "tools-top", code: "" });
  async function load() {
    setLoading(true); setError("");
    try { const response = await fetch("/api/admin/ads", { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Ad slots unavailable"); setItems(data.slots || []); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Ad slots unavailable"); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function save(item: Slot) {
    setSaving(item.id); setError("");
    try { const response = await fetch("/api/admin/ads", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Save failed"); setItems(current => current.map(value => value.id === item.id ? data.slot : value)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Save failed"); }
    finally { setSaving(""); }
  }
  async function add(event: FormEvent) {
    event.preventDefault(); setError("");
    try { const response = await fetch("/api/admin/ads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Create failed"); setItems(current => [...current, data.slot]); setDraft({ id: "", name: "", provider: "custom", placement: "tools-top", code: "" }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Create failed"); }
  }
  return <section className="panel mt-8 space-y-5">
    <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Ad Slot Manager</h2><p className="mt-1 text-sm text-slate-500">Store and manage ad snippets. Saved code is not executed or displayed publicly until a placement is safely integrated.</p></div><button type="button" onClick={() => void load()} className="rounded-lg border p-2" aria-label="Refresh ad slots"><RefreshCw size={17}/></button></div>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    <form onSubmit={add} className="grid gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2">
      <input required pattern="[a-z0-9][a-z0-9_-]{1,39}" className="field" placeholder="slot-id" value={draft.id} onChange={e=>setDraft({...draft,id:e.target.value})}/>
      <input required maxLength={80} className="field" placeholder="Slot name" value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/>
      <select className="field" value={draft.provider} onChange={e=>setDraft({...draft,provider:e.target.value})}><option value="custom">Custom</option><option value="adsense">AdSense</option><option value="adsterra">Adsterra</option></select>
      <select className="field" value={draft.placement} onChange={e=>setDraft({...draft,placement:e.target.value})}>{placements.map(value=><option key={value}>{value}</option>)}</select>
      <textarea className="field min-h-24 font-mono text-xs sm:col-span-2" maxLength={12000} placeholder="Ad code (stored only; not executed)" value={draft.code} onChange={e=>setDraft({...draft,code:e.target.value})}/>
      <button className="btn inline-flex items-center justify-center gap-2 sm:col-span-2"><Plus size={16}/> Add slot</button>
    </form>
    {loading ? <p className="py-5 text-sm text-slate-500">Loading ad slots…</p> : !items.length ? <p className="py-5 text-sm text-slate-500">No ad slots configured yet.</p> : <div className="space-y-4">{items.map(item=><article key={item.id} className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex flex-wrap items-center justify-between gap-3"><div><b>{item.name}</b><p className="text-xs text-slate-500">{item.id} · {item.provider} · {item.placement}</p></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={item.enabled} onChange={e=>setItems(current=>current.map(value=>value.id===item.id?{...value,enabled:e.target.checked}:value))}/> Enabled</label></div><textarea aria-label={"Ad code for "+item.name} className="field min-h-24 font-mono text-xs" maxLength={12000} value={item.code} onChange={e=>setItems(current=>current.map(value=>value.id===item.id?{...value,code:e.target.value}:value))}/><div className="flex justify-end"><button type="button" disabled={saving===item.id} onClick={()=>void save(item)} className="btn inline-flex items-center gap-2"><Save size={15}/>{saving===item.id?"Saving…":"Save changes"}</button></div></article>)}</div>}
  </section>;
}
