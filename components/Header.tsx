"use client";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { useState } from "react";
import { Menu, X, Search, ChevronDown, Send, House, Sparkles } from "lucide-react";


const links = [
  {name:"AI Tools",href:"/ai-tools",children:[["AI Writing","/ai-tools/ai-writing-tools"],["Small Business AI","/ai-tools/ai-tools-for-small-business"]]},
  {name:"SEO Tools",href:"/tools",children:[["All SEO Utilities","/tools"],["AI SEO Guide","/ai-tools/ai-seo-tools"]]},
  {name:"Software",href:"/software",children:[["Software Directory","/software"],["Compare Tools","/software/compare?tools=chatgpt,claude"]]},
  {name:"Guides",href:"/ai-tools",children:[["AI Guides","/ai-tools"],["Hosting Guides","/hosting"]]},
];
export default function Header(){
 const [open,setOpen]=useState(false);
 return <header className="site-header sticky top-0 z-50">
  <div className="site-shell flex min-h-[62px] items-center justify-between gap-4">
   <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="ToolNest home">
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-10 w-10 shrink-0"><defs><linearGradient id="tnLogo" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse"><stop stopColor="#6d3be8"/><stop offset="1" stopColor="#4020b7"/></linearGradient></defs><path d="M7 29.5 27.5 9.8a6.5 6.5 0 0 1 9 0L57 29.2l-7.3 7.5-17.7-17-17.8 17.1L7 29.5Z" fill="url(#tnLogo)"/><path d="M14 35.2 32 18.1l18 17.1v17.1H37.8V39.8H26.2v12.5H14V35.2Z" fill="url(#tnLogo)"/><path d="M26.2 52.3V39.8h11.6v12.5" fill="white"/></svg>
    <span><span className="block text-[23px] font-extrabold leading-6 tracking-[-.055em] text-slate-950">Tool<span className="text-violet-700">Nest</span></span><span className="block text-[9px] font-semibold tracking-wide text-slate-600">Discover • Compare • Grow</span></span>
   </Link>
   <nav className="hidden items-center gap-0 xl:flex">
    <Link href="/" className="rounded-lg bg-violet-700 px-3 py-2 text-[11px] font-bold text-white"><House size={13} className="mr-1 inline"/>Home</Link>
    {links.map(item=><div key={item.name} className="group relative">
      <Link href={item.href} className="flex items-center gap-1 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-slate-700 hover:bg-violet-50 hover:text-violet-800">{item.name}<ChevronDown size={12}/></Link>
      <div className="invisible absolute left-0 top-full z-50 mt-1 min-w-48 rounded-xl border border-violet-100 bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">{item.children.map(([label,href])=><Link key={href} href={href} className="block rounded-lg px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-violet-800">{label}</Link>)}</div>
     </div>)}
    <Link href="/ai-tools" className="rounded-lg px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-violet-50">Blog</Link>
    <Link href="/about" className="rounded-lg px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-violet-50">About</Link>
    <Link href="/contact" className="rounded-lg px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-violet-50">Contact</Link>
   </nav>
   <div className="flex shrink-0 items-center gap-2">
    <Link href="/tools" aria-label="Search tools" className="rounded-lg p-2 text-slate-700 hover:bg-violet-50 hover:text-violet-800"><Search size={19}/></Link>
    <ThemeToggle/>
    <Link href="/contact" className="hidden items-center gap-1.5 rounded-lg border border-violet-500 px-3.5 py-2 text-xs font-extrabold text-violet-800 hover:bg-violet-50 sm:inline-flex">Submit Tool <Send size={13}/></Link>
    <button aria-label="Toggle navigation" aria-expanded={open} className="rounded-lg border border-slate-200 p-2 text-slate-700 xl:hidden" onClick={()=>setOpen(!open)}>{open?<X size={19}/>:<Menu size={19}/>}</button>
   </div>
  </div>
  {open&&<nav className="border-t border-violet-100 bg-white px-5 py-3 shadow-lg xl:hidden">
   <Link href="/" onClick={()=>setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-bold text-violet-800">Home</Link>
   {[["AI Tools","/ai-tools"],["SEO Tools","/tools"],["Software","/software"],["Guides","/ai-tools"],["Blog","/ai-tools"],["About","/about"],["Contact","/contact"],["Submit Tool","/contact"]].map(([label,href])=><Link key={label} href={href} onClick={()=>setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-violet-50">{label}</Link>)}
  </nav>}
 </header>;
}
