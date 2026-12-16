"use client";
import Link from "next/link";
import { ArrowUpRight, Star, Image as ImageIcon, FileText, Type, Code2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import type { Tool } from "@/lib/tools";
const categoryVisual = {
 image:{Icon:ImageIcon,label:"IMAGE TOOL"},pdf:{Icon:FileText,label:"PDF TOOL"},text:{Icon:Type,label:"TEXT TOOL"},developer:{Icon:Code2,label:"DEV TOOL"},seo:{Icon:Search,label:"SEO TOOL"}
} as const;
export default function ToolCard({tool}:{tool:Tool}){
 const [saved,setSaved]=useState(false);
 useEffect(()=>{try{setSaved((JSON.parse(localStorage.getItem("toolnest-favorites")||"[]") as string[]).includes(tool.slug))}catch{}},[tool.slug]);
 function toggle(event:MouseEvent<HTMLButtonElement>){event.preventDefault();event.stopPropagation();try{const items=JSON.parse(localStorage.getItem("toolnest-favorites")||"[]") as string[];const next=saved?items.filter(item=>item!==tool.slug):[...items.filter(item=>item!==tool.slug),tool.slug];localStorage.setItem("toolnest-favorites",JSON.stringify(next));window.dispatchEvent(new Event("toolnest-favorites-updated"));setSaved(!saved)}catch{setSaved(!saved)}}
 const visual=categoryVisual[tool.category]||categoryVisual.developer;const Icon=visual.Icon;
 return <Link href={"/tools/"+tool.slug} onClick={()=>{try{const old=JSON.parse(localStorage.getItem("toolnest-recent")||"[]") as string[];localStorage.setItem("toolnest-recent",JSON.stringify([tool.slug,...old.filter(item=>item!==tool.slug)].slice(0,8)))}catch{}}} className="group relative flex min-h-[150px] flex-col rounded-2xl border border-slate-200/80 bg-white/70 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white hover:shadow-lg hover:shadow-emerald-950/5 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-900 dark:hover:bg-[#142437] sm:min-h-[165px] sm:p-6">
 <div className="mb-4 flex items-center justify-between"><span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"><Icon size={19} strokeWidth={1.8}/><span className="text-[10px] font-bold tracking-[.13em]">{visual.label}</span></span><button type="button" aria-label={saved?"Remove from favourites":"Add to favourites"} aria-pressed={saved} onClick={toggle} className="rounded-full p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-500"><Star size={16} className={saved?"fill-amber-400 text-amber-500":""}/></button></div>
 <div className="flex flex-1 items-start justify-between gap-3"><div className="min-w-0"><h3 className="text-[16px] font-extrabold tracking-tight text-slate-900 transition group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">{tool.name}</h3><p className="mt-2 line-clamp-2 text-[13px] leading-5 text-slate-500 dark:text-slate-400">{tool.description}</p></div><span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 transition group-hover:bg-emerald-50 group-hover:text-emerald-700 dark:group-hover:bg-emerald-950/50 dark:group-hover:text-emerald-300"><ArrowUpRight size={18}/></span></div>
 </Link>;
}