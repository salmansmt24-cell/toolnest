"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, Wrench, Search, ArrowUpRight } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const links = [["All Tools", "/tools"], ["Website References", "/website-inspiration"], ["Software", "/software"], ["Categories", "/categories"], ["AI Guides", "/ai-tools"], ["Hosting", "/hosting"], ["About", "/about"], ["Contact", "/contact"]];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#fbfcf9]/90 backdrop-blur-xl dark:border-slate-700/70 dark:bg-[#0c1724]/90">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-5">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <span className="rounded-2xl bg-[#1d5b43] p-2.5 text-white shadow-md shadow-emerald-950/15 transition group-hover:rotate-[-5deg]"><Wrench size={21}/></span>
          <span><span className="block text-xl font-black tracking-tight text-[#173b2e] dark:text-white">ToolNest<span className="text-emerald-600">.</span></span><span className="-mt-0.5 block text-[10px] font-semibold tracking-[.14em] text-slate-400">TOOLS FOR EVERYDAY</span></span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">{links.map(([name,href])=><Link key={href} href={href} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-200">{name}</Link>)}</nav>
        <div className="flex items-center gap-2">
          <Link href="/tools" aria-label="Find a tool" className="hidden rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:inline-flex"><Search size={18}/></Link>
          <ThemeToggle/>
          <Link href="/website-inspiration" className="hidden items-center gap-2 rounded-xl bg-[#1d5b43] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#174a36] sm:inline-flex">Website ideas <ArrowUpRight size={16}/></Link>
          <button aria-label="Toggle navigation" aria-expanded={open} className="rounded-xl border border-slate-200 p-2.5 text-slate-700 dark:border-slate-700 dark:text-slate-200 lg:hidden" onClick={()=>setOpen(!open)}>{open?<X size={20}/>:<Menu size={20}/>}</button>
        </div>
      </div>
      {open&&<nav className="border-t border-slate-100 bg-[#fbfcf9] px-5 py-3 dark:border-slate-700 dark:bg-[#0c1724] lg:hidden">{links.map(([name,href])=><Link key={href} href={href} className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:bg-slate-800" onClick={()=>setOpen(false)}>{name}</Link>)}</nav>}
    </header>
  );
}
