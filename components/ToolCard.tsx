"use client";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import type { Tool } from "@/lib/tools";

const styles: Record<string,{image:string;label:string}> = {
  image:{image:"https://images.unsplash.com/photo-1516035069371-29a1b1f32eae?auto=format&fit=crop&w=900&q=85",label:"IMAGE"},
  pdf:{image:"https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=900&q=85",label:"PDF"},
  text:{image:"https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=85",label:"TEXT"},
  developer:{image:"https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=85",label:"DEVELOPER"},
  seo:{image:"https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85",label:"SEO"}
};

export default function ToolCard({ tool }: { tool: Tool }) {
  const [saved,setSaved]=useState(false);
  useEffect(()=>{try{setSaved((JSON.parse(localStorage.getItem("toolnest-favorites")||"[]") as string[]).includes(tool.slug))}catch{}},[tool.slug]);
  function toggle(event:MouseEvent<HTMLButtonElement>){
    event.preventDefault();event.stopPropagation();
    try{const items=JSON.parse(localStorage.getItem("toolnest-favorites")||"[]") as string[];const next=saved?items.filter(item=>item!==tool.slug):[...items.filter(item=>item!==tool.slug),tool.slug];localStorage.setItem("toolnest-favorites",JSON.stringify(next));window.dispatchEvent(new Event("toolnest-favorites-updated"));setSaved(!saved)}catch{setSaved(!saved)}
  }
  const style=styles[tool.category]||{image:"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85",label:tool.category.toUpperCase()};
  return <Link href={"/tools/"+tool.slug} onClick={()=>{try{const old=JSON.parse(localStorage.getItem("toolnest-recent")||"[]") as string[];localStorage.setItem("toolnest-recent",JSON.stringify([tool.slug,...old.filter(item=>item!==tool.slug)].slice(0,8)))}catch{}}}
    className="group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[1.4rem] px-5 py-5 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_-28px_rgba(24,70,49,.38)] dark:hover:bg-[#142437] sm:min-h-[205px] sm:px-6 sm:py-6">
    <div className="relative -mx-5 -mt-5 mb-5 h-36 overflow-hidden sm:-mx-6 sm:-mt-6 sm:h-40">
      <img src={style.image} alt={tool.name+" কাজের preview"} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
      <span className="absolute bottom-3 left-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold tracking-[.16em] text-slate-700 backdrop-blur">{style.label}</span>
      <span className="absolute right-3 top-3">
        <button type="button" aria-label={saved?"Remove from favourites":"Add to favourites"} aria-pressed={saved} onClick={toggle} className="rounded-full bg-white/90 p-2 text-slate-500 opacity-0 shadow-sm transition hover:bg-amber-50 hover:text-amber-500 focus:opacity-100 group-hover:opacity-100"><Star size={16} className={saved?"fill-amber-400 text-amber-500":""}/></button>
      </span>
    </div>
    <div className="flex items-center justify-end">
        <button type="button" aria-label={saved?"Remove from favourites":"Add to favourites"} aria-pressed={saved} onClick={toggle} className="rounded-full p-2 text-slate-300 opacity-0 transition hover:bg-amber-50 hover:text-amber-500 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-slate-800">{/* favourite */}<Star size={16} className={saved?"fill-amber-400 text-amber-500":""}/></button>
        <span className="grid h-9 w-9 place-items-center rounded-full text-slate-400 transition group-hover:bg-emerald-50 group-hover:text-emerald-700 dark:group-hover:bg-emerald-950/50 dark:group-hover:text-emerald-300"><ArrowUpRight size={19}/></span>
      </span>
    </div>
    <div className="mt-0">
      <h3 className="text-[17px] font-extrabold tracking-tight text-slate-900 transition group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">{tool.name}</h3>
      <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-slate-500 dark:text-slate-400">{tool.description}</p>
      <span className="mt-4 block h-px w-8 bg-slate-200 transition-all duration-300 group-hover:w-16 group-hover:bg-emerald-500 dark:bg-slate-700"/>
    </div>
  </Link>;
}