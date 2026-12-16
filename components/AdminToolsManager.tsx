"use client";

import { useEffect, useState, FormEvent } from "react";

type Tool = { slug:string; name:string; category:string; description:string; keywords:string[]; enabled:boolean; sort_order:number };
const categories = ["image","pdf","text","developer","seo"];

export default function AdminToolsManager() {
  const [items,setItems]=useState<Tool[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [saving,setSaving]=useState(false);
  const [form,setForm]=useState({slug:"",name:"",category:"image",description:""});
  async function load(){
    setLoading(true);setError("");
    try{const r=await fetch("/api/admin/tools",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error);setItems(d.tools||[]);}
    catch(e){setError(e instanceof Error?e.message:"তথ্য লোড হয়নি");}
    finally{setLoading(false);}
  }
  useEffect(()=>{void load();},[]);
  async function add(e:FormEvent){
    e.preventDefault();setSaving(true);setError("");
    try{const r=await fetch("/api/admin/tools",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const d=await r.json();if(!r.ok)throw new Error(d.error);setForm({slug:"",name:"",category:"image",description:""});await load();}
    catch(e){setError(e instanceof Error?e.message:"টুল তৈরি হয়নি");}
    finally{setSaving(false);}
  }
  async function update(slug:string,patch:Partial<Tool>){
    setError("");
    try{const r=await fetch("/api/admin/tools",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug,...patch})});const d=await r.json();if(!r.ok)throw new Error(d.error);await load();}
    catch(e){setError(e instanceof Error?e.message:"পরিবর্তন সংরক্ষণ হয়নি");}
  }
  async function remove(slug:string){
    if(!window.confirm(`“${slug}” টুলটি মুছে ফেলতে চাও? এটি শুধু Admin Catalog থেকে মুছবে।`))return;
    try{const r=await fetch(`/api/admin/tools?slug=${encodeURIComponent(slug)}`,{method:"DELETE"});const d=await r.json();if(!r.ok)throw new Error(d.error);await load();}
    catch(e){setError(e instanceof Error?e.message:"টুল মুছে ফেলা যায়নি");}
  }
  return <section className="panel p-6 mt-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">টুল ব্যবস্থাপনা</h2><p className="text-sm text-slate-500 mt-1">Database catalog metadata manage করো। নতুন slug-এর জন্য আলাদা tool implementation প্রয়োজন; শুধু এখানে যোগ করলে কার্যকর tool page তৈরি হবে না।</p></div><button onClick={()=>void load()} className="rounded-lg border px-3 py-2 text-sm">Refresh</button></div>
    <form onSubmit={add} className="grid md:grid-cols-2 gap-3 mt-5">
      <input required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="tool-slug" value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} className="rounded-xl border bg-transparent p-3"/>
      <input required maxLength={100} placeholder="Tool name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="rounded-xl border bg-transparent p-3"/>
      <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="rounded-xl border bg-transparent p-3">{categories.map(c=><option key={c}>{c}</option>)}</select>
      <input maxLength={500} placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="rounded-xl border bg-transparent p-3"/>
      <button disabled={saving} className="md:col-span-2 rounded-xl bg-blue-600 text-white font-bold py-3 disabled:opacity-60">{saving?"সংরক্ষণ হচ্ছে...":"নতুন টুল যোগ করো"}</button>
    </form>
    {error&&<p role="alert" className="text-sm text-red-600 mt-4">{error}</p>}
    {loading?<p className="py-8 text-slate-500">লোড হচ্ছে...</p>:items.length===0?<p className="py-8 text-slate-500">Database-এ এখনো কোনো টুল নেই।</p>:<div className="mt-6 divide-y divide-slate-200 dark:divide-slate-700">{items.map(t=><div key={t.slug} className="py-4 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="font-bold">{t.name}</p><p className="text-xs text-slate-500">{t.slug} · {t.category}</p><p className="text-sm text-slate-500 mt-1">{t.description}</p></div><div className="flex items-center gap-2"><button onClick={()=>void update(t.slug,{enabled:!t.enabled})} className="rounded-lg border px-3 py-2 text-xs font-semibold">{t.enabled?"সক্রিয়":"নিষ্ক্রিয়"}</button><button onClick={()=>void remove(t.slug)} className="rounded-lg border border-red-300 text-red-600 px-3 py-2 text-xs font-semibold">মুছুন</button></div></div>)}</div>}
  </section>;
}
