import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Palette, SearchCheck, Bot, Server } from "lucide-react";

export const metadata: Metadata = {
  title: "ToolNest Guides & Resources",
  description: "Practical guides to AI tools, SEO software, design platforms and web hosting.",
  alternates: { canonical: "/blog" },
};

const posts = [
  { title: "ChatGPT for Beginners: Complete Guide", description: "A practical checklist for choosing and using AI writing assistants.", href: "/ai-tools/ai-writing-tools", category: "AI GUIDE", icon: Bot, tone: "bg-emerald-50 text-emerald-700" },
  { title: "SEO Tools Guide: Boost Your Website", description: "Understand keyword research, technical checks and content optimisation.", href: "/ai-tools/ai-seo-tools", category: "SEO GUIDE", icon: SearchCheck, tone: "bg-sky-50 text-sky-700" },
  { title: "Canva Tutorial: Design Like a Pro", description: "Explore design workflows and practical visual-content software.", href: "/software/canva", category: "DESIGN", icon: Palette, tone: "bg-violet-50 text-violet-700" },
  { title: "AI Tools for Small Businesses", description: "Practical ways to evaluate AI tools for content, research and operations.", href: "/ai-tools/ai-tools-for-small-business", category: "BUSINESS", icon: BookOpen, tone: "bg-amber-50 text-amber-700" },
  { title: "Hostinger: What to Check Before Buying", description: "Compare renewal pricing, backups, resource limits and support.", href: "/hosting/hostinger-review", category: "HOSTING", icon: Server, tone: "bg-blue-50 text-blue-700" },
];

export default function BlogPage() {
  return <main className="min-h-screen">
    <section className="site-gradient px-5 py-14 md:py-20"><div className="mx-auto max-w-7xl">
      <p className="text-xs font-extrabold uppercase tracking-[.2em] text-violet-700">ToolNest knowledge hub</p>
      <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-slate-950 md:text-6xl">Guides &amp; Resources</h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-slate-700">Helpful explainers and practical checklists to help you compare software, understand online tools and make informed choices.</p>
    </div></section>
    <section className="mx-auto max-w-7xl px-5 py-12"><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => <Link key={post.href} href={post.href} className="site-card flex min-h-48 gap-4 p-5">
        <span className={"grid h-14 w-14 shrink-0 place-items-center rounded-2xl " + post.tone}><post.icon size={27}/></span>
        <span className="min-w-0"><span className="text-[10px] font-extrabold tracking-wider text-violet-700">{post.category}</span><span className="mt-1 block text-lg font-extrabold text-slate-900">{post.title}</span><span className="mt-2 block text-sm leading-6 text-slate-600">{post.description}</span><span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-violet-700">Read guide <ArrowUpRight size={14}/></span></span>
      </Link>)}
    </div></section>
  </main>;
}
