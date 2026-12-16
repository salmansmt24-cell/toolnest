import type {Metadata} from "next";
import {Sparkles, ShieldCheck, Zap} from "lucide-react";
import SearchTools from "@/components/SearchTools";
import InstallAppHelp from "@/components/InstallAppHelp";
import {tools} from "@/lib/tools";

export const metadata:Metadata={
  title:"All Free Online Tools",
  description:"Explore free online image, PDF, text, developer and SEO tools in one clean workspace."
};

export default function Page(){
  return <main className="min-h-screen">
    <section className="relative isolate overflow-hidden bg-[#f0f5ef] px-5 pb-12 pt-14 dark:bg-[#101e2d] md:pb-16 md:pt-20">
      <div className="absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl dark:bg-emerald-900/20"/>
      <div className="mx-auto max-w-7xl">
        <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.2em] text-emerald-800 dark:text-emerald-300"><Sparkles size={14}/> THE TOOL LIBRARY</p>
        <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><h1 className="max-w-3xl text-4xl font-black tracking-[-.045em] text-[#18352b] dark:text-white md:text-6xl">A better way to get things done.</h1><p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">Explore useful tools for everyday work. Find what you need, open it, and get straight to the task.</p></div>
          <div className="flex shrink-0 items-center gap-5 text-sm text-slate-600 dark:text-slate-300"><span className="text-3xl font-black tracking-tight text-emerald-800 dark:text-emerald-300">{tools.length}<span className="text-base">+</span></span><span className="max-w-24 leading-5">free tools<br/>to explore</span></div>
        </div>
        <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300"><span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-emerald-700"/> Privacy-conscious</span><span className="inline-flex items-center gap-2"><Zap size={15} className="text-emerald-700"/> Quick workflows</span><span>No complicated setup</span></div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-5 pt-7"><InstallAppHelp/></section>
    <section className="mx-auto max-w-7xl px-5 py-12 md:py-16"><SearchTools/></section>
  </main>;
}