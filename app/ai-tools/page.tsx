import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BrainCircuit, CheckCircle2, Sparkles } from "lucide-react";
export const metadata: Metadata = {
  title: "AI Tools & Software Guides",
  description: "Practical guides to AI writing, research, productivity and marketing software for creators and small businesses.",
  alternates: { canonical: "/ai-tools" },
};
const topics = [
  { title: "AI writing assistants", description: "Compare tools for drafting, editing, outlining and repurposing content.", href: "/ai-tools/ai-writing-tools" },
  { title: "AI tools for small businesses", description: "Explore practical AI workflows for marketing, operations and customer support.", href: "/ai-tools/ai-tools-for-small-business" },
  { title: "AI SEO software", description: "Understand keyword research, content optimisation and search visibility platforms.", href: "/ai-tools/ai-seo-tools" },
];
export default function AiToolsPage() {
 return <main className="mx-auto max-w-7xl px-5 py-14 md:py-20">
  <div className="max-w-3xl"><p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700 dark:text-emerald-300"><Sparkles size={14}/> Software guides</p><h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-6xl">Find AI tools that fit the work.</h1><p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">Independent, practical explainers to help you understand AI software before choosing a plan. We focus on use cases, limitations, pricing checks and alternatives—not hype.</p></div>
  <div className="mt-10 grid gap-5 md:grid-cols-3">{topics.map((topic)=><Link key={topic.href} href={topic.href} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg dark:border-slate-700 dark:bg-[#142033]"><BrainCircuit className="text-emerald-700 dark:text-emerald-300"/><h2 className="mt-5 text-xl font-extrabold text-slate-900 dark:text-white">{topic.title}</h2><p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{topic.description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">Explore guide <ArrowUpRight size={16}/></span></Link>)}</div>
  <section className="mt-12 rounded-2xl bg-[#edf5ee] p-6 dark:bg-emerald-950/30"><h2 className="flex items-center gap-2 text-lg font-extrabold text-[#18352b] dark:text-white"><CheckCircle2 size={20}/> How we evaluate software</h2><p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">We look at intended users, core features, learning curve, plan limitations, integrations, privacy information and cancellation terms. Product details and prices can change, so confirm them with the provider before buying. Read our <Link className="font-bold underline" href="/affiliate-disclosure">affiliate disclosure</Link>.</p></section>
 </main>;
}
