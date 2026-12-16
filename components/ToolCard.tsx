"use client";
import Link from "next/link";
import { ArrowUpRight, Star, Image as ImageIcon, FileText, Code2, Search, Type } from "lucide-react";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import type { Tool } from "@/lib/tools";
const categoryIcon = { image: ImageIcon, pdf: FileText, text: Type, developer: Code2, seo: Search };
export default function ToolCard({ tool }: { tool: Tool }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { setSaved((JSON.parse(localStorage.getItem("toolnest-favorites") || "[]") as string[]).includes(tool.slug)); } catch {} }, [tool.slug]);
  function toggle(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault(); event.stopPropagation();
    try {
      const items = JSON.parse(localStorage.getItem("toolnest-favorites") || "[]") as string[];
      const next = saved ? items.filter(item => item !== tool.slug) : [...items.filter(item => item !== tool.slug), tool.slug];
      localStorage.setItem("toolnest-favorites", JSON.stringify(next));
      window.dispatchEvent(new Event("toolnest-favorites-updated")); setSaved(!saved);
    } catch { setSaved(!saved); }
  }
  const Icon = categoryIcon[tool.category] || Search;
  return <Link href={"/tools/" + tool.slug} onClick={() => {
    try { const old = JSON.parse(localStorage.getItem("toolnest-recent") || "[]") as string[]; localStorage.setItem("toolnest-recent", JSON.stringify([tool.slug, ...old.filter(item => item !== tool.slug)].slice(0, 8))); } catch {}
  }} className="group flex items-center gap-4 rounded-xl border-b border-slate-200/80 px-3 py-4 transition hover:bg-emerald-50/70 dark:border-slate-700 dark:hover:bg-emerald-950/20 sm:px-4">
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"><Icon size={20}/></span>
    <span className="min-w-0 flex-1">
      <span className="flex flex-wrap items-center gap-2"><span className="font-bold text-slate-900 transition group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">{tool.name}</span><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800">{tool.category}</span></span>
      <span className="mt-1 block text-sm leading-6 text-slate-500 dark:text-slate-400">{tool.description}</span>
    </span>
    <button type="button" aria-label={saved ? "Remove from favourites" : "Add to favourites"} aria-pressed={saved} onClick={toggle} className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-amber-500 dark:hover:bg-slate-800"><Star size={17} className={saved ? "fill-amber-400 text-amber-500" : ""}/></button>
    <ArrowUpRight size={18} className="shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-700"/>
  </Link>;
}