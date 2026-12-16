"use client";
import Link from "next/link";
import { ArrowUpRight, Star, Image as ImageIcon, FileText, Code2, Search, Type, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import type { Tool } from "@/lib/tools";

const styles: Record<string,{icon:typeof ImageIcon; tone:string; glow:string; label:string}> = {
  image:{icon:ImageIcon,tone:"bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300",glow:"group-hover:text-orange-700 dark:group-hover:text-orange-300",label:"IMAGE"},
  pdf:{icon:FileText,tone:"bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",glow:"group-hover:text-rose-700 dark:group-hover:text-rose-300",label:"PDF"},
  text:{icon:Type,tone:"bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",glow:"group-hover:text-sky-700 dark:group-hover:text-sky-300",label:"TEXT"},
  developer:{icon:Code2,tone:"bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300",glow:"group-hover:text-violet-700 dark:group-hover:text-violet-300",label:"DEVELOPER"},
  seo:{icon:Search,tone:"bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",glow:"group-hover:text-emerald-700 dark:group-hover:text-emerald-300",label:"SEO"}
};

export default function ToolCard({ tool }: { tool: Tool }) {
  const [saved,setSaved]=useState(false);
  useEffect(()=>{try{setSaved((JSON.parse(localStorage.getItem("toolnest-favorites")||"[]") as string[]).includes(tool.slug))}catch{}},[tool.slug]);
  function toggle(event:MouseEvent<HTMLButtonElement>){
    event.preventDefault();event.stopPropagation();
    try{const items=JSON.parse(localStorage.getItem("toolnest-favorites")||"[]") as string[];const next=saved?items.filter(item=>item!==tool.slug):[...items.filter(item=>item!==tool.slug),tool.slug];localStorage.setItem("toolnest-favorites",JSON.stringify(next));window.dispatchEvent(new Event("toolnest-favorites-updated"));setSaved(!saved)}catch{setSaved(!saved)}
  }
  const style=styles[tool.category]||{icon:Wrench,tone:"bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",glow:"group-hover:text-emerald-700",label:tool.category.toUpperCase()};
  const Icon=style.icon;
  return <Link href={"/tools/"+tool.slug} onClick={()=>{try{const old=JSON.parse(localStorage.getItem("toolnest-recent")||"[]") as string[];localStorage.setItem("toolnest-recent",JSON.stringify([tool.slug,...old.filter(item=>item!==tool.slug)].slice(0,8)))}catch{}}}
    className="group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[1.4rem] px-5 py-5 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_-28px_rgba(24,70,49,.38)] dark:hover:bg-[#142437] sm:min-h-[205px] sm:px-6 sm:py-6">
    <div className="flex items-start justify-between">
      <span className={"grid h-12 w-12 place-items-center rounded-2xl transition duration-300 group-hover:rotate-[-5deg] group-hover:scale-105 "+style.tone}><Icon size={22}/></span>
      <span className="flex items-center gap-2">
        <button type="button" aria-label={saved?"Remove from favourites":"Add to favourites"} aria-pressed={saved} onClick={toggle} className="rounded-full p-2 text-slate-300 opacity-0 transition hover:bg-amber-50 hover:text-amber-500 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-slate-800">{/* favourite */}<Star size={16} className={saved?"fill-amber-400 text-amber-500":""}/></button>
        <span className="grid h-9 w-9 place-items-center rounded-full text-slate-400 transition group-hover:bg-emerald-50 group-hover:text-emerald-700 dark:group-hover:bg-emerald-950/50 dark:group-hover:text-emerald-300"><ArrowUpRight size={19}/></span>
      </span>
    </div>
    <div className="mt-7">
      <p className="text-[10px] font-extrabold tracking-[.19em] text-slate-400">{style.label}</p>
      <h3 className={"mt-2 text-[17px] font-extrabold tracking-tight text-slate-900 transition "+style.glow+" dark:text-white"}>{tool.name}</h3>
      <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-slate-500 dark:text-slate-400">{tool.description}</p>
      <span className="mt-4 block h-px w-8 bg-slate-200 transition-all duration-300 group-hover:w-16 group-hover:bg-emerald-500 dark:bg-slate-700"/>
    </div>
  </Link>;
}