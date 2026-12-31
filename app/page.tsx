import Link from "next/link";
import { ArrowRight, Check, Sparkles, ShieldCheck, Zap, Image as ImageIcon, FileText, Code2, Search as SearchIcon, Globe2, WandSparkles } from "lucide-react";
import SearchTools from "@/components/SearchTools";
import { categories, tools } from "@/lib/tools";

const categoryIcons = [ImageIcon, FileText, Globe2, Code2, SearchIcon];
const featured = ["image-compressor", "merge-pdf", "qr-code-generator", "word-counter"].map((slug) => tools.find((tool) => tool.slug === slug)).filter(Boolean);

export default function Home() {
  return (
    <main>
      <section className="relative isolate overflow-hidden bg-[#f7f8f4] dark:bg-[#0c1724]">
        <div className="absolute inset-0 -z-10 opacity-70" style={{backgroundImage:"radial-gradient(#c8d4c8 1px, transparent 1px)",backgroundSize:"24px 24px"}} />
        <div className="absolute -right-32 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#d9e9dc] blur-3xl dark:bg-emerald-950/40" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 md:grid-cols-[1.05fr_.95fr] md:pb-28 md:pt-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 text-xs font-bold tracking-wide text-emerald-800 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-emerald-200"><Sparkles size={14}/> YOUR EVERYDAY DIGITAL TOOLKIT</div>
            <h1 className="mt-7 max-w-2xl text-5xl font-black leading-[1.04] tracking-[-.055em] text-[#152c27] dark:text-white sm:text-6xl lg:text-7xl">Small tasks.<br/><span className="text-[#31835e] dark:text-emerald-300">Done beautifully.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 dark:text-slate-300 md:text-lg">A thoughtful collection of free tools for images, PDFs, text and everyday work. No clutter, no complicated setup—just get it done.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tools" className="inline-flex items-center gap-2 rounded-xl bg-[#1d5b43] px-6 py-3.5 font-bold text-white shadow-lg shadow-emerald-950/15 transition hover:-translate-y-0.5 hover:bg-[#174a36]">Explore all tools <ArrowRight size={18}/></Link>
              <Link href="/categories" className="inline-flex items-center gap-2 rounded-xl border border-[#d7e0d7] bg-white/80 px-6 py-3.5 font-bold text-[#24483a] transition hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Browse categories</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-2"><Check size={16} className="text-emerald-600"/> Free to use</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-600"/> Privacy-conscious</span>
              <span className="inline-flex items-center gap-2"><Zap size={16} className="text-emerald-600"/> No signup needed</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-emerald-200/70 to-lime-100/40 blur-2xl dark:from-emerald-900/30 dark:to-lime-900/10"/>
            <div className="relative rounded-[1.8rem] border border-white/80 bg-white/90 p-5 shadow-[0_28px_90px_-35px_rgba(20,58,43,.35)] backdrop-blur dark:border-slate-700 dark:bg-[#142437] sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-700"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700 dark:text-emerald-300">ToolNest workspace</p><h2 className="mt-1 text-xl font-extrabold text-[#1c3029] dark:text-white">What are we doing today?</h2></div><span className="rounded-xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"><WandSparkles size={22}/></span></div>
              <div className="mt-5 flex flex-col gap-1">
                {[{name:"Image Compressor",desc:"Make images lighter",icon:ImageIcon,slug:"image-compressor",tone:"bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300"},{name:"Merge PDF",desc:"Combine documents",icon:FileText,slug:"merge-pdf",tone:"bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"},{name:"QR Code Generator",desc:"Create a QR in seconds",icon:Globe2,slug:"qr-code-generator",tone:"bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300"},{name:"Word Counter",desc:"Count words instantly",icon:Code2,slug:"word-counter",tone:"bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300"}].map(item=>{const Icon=item.icon;return <Link key={item.slug} href={"/tools/"+item.slug} className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-emerald-50 dark:hover:bg-emerald-950/30"><span className={"inline-flex shrink-0 rounded-xl p-2.5 "+item.tone}><Icon size={18}/></span><span className="min-w-0"><h3 className="font-bold text-slate-800 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">{item.name}</h3><p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{item.desc}</p></span><ArrowRight size={16} className="ml-auto shrink-0 text-slate-400 group-hover:text-emerald-700"/></Link>})}
              </div>
              <Link href="/tools" className="mt-4 flex items-center justify-between rounded-xl bg-[#f3f7f2] px-4 py-3 text-sm font-bold text-[#285840] transition hover:bg-[#e8f1e8] dark:bg-slate-800 dark:text-emerald-200"><span>Explore {tools.length} useful tools</span><ArrowRight size={17}/></Link>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-slate-800 sm:flex"><span className="rounded-full bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><ShieldCheck size={18}/></span><div><p className="text-xs font-bold text-slate-800 dark:text-white">Simple by design</p><p className="text-[11px] text-slate-500">Less friction, more focus</p></div></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-10">
        <Link href="/website-inspiration" className="group flex flex-col gap-5 rounded-[1.8rem] border border-emerald-100 bg-[#f1f7f1] p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-950/5 dark:border-slate-700 dark:bg-[#142033] md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex items-start gap-4"><span className="rounded-2xl bg-white p-3.5 text-emerald-700 shadow-sm dark:bg-slate-800 dark:text-emerald-300"><Globe2 size={24}/></span><div><p className="text-xs font-extrabold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">New · For client projects</p><h2 className="mt-2 text-xl font-black tracking-tight text-slate-900 dark:text-white md:text-2xl">Website Reference Finder</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Enter a website category and discover real websites to use as design and feature references for your clients.</p></div></div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1d5b43] px-5 py-3 font-bold text-white transition group-hover:bg-[#174a36]">Explore references <ArrowRight size={17}/></span>
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 md:py-20">
        <div className="mx-auto mb-9 max-w-2xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700 dark:text-emerald-300">Find your tool</p><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 dark:text-white md:text-4xl">What would you like to get done?</h2><p className="mt-3 text-slate-500 dark:text-slate-400">Search, filter, and launch the right tool in seconds.</p></div>
        <SearchTools/>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700 dark:text-emerald-300">Organised for you</p><h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">Browse by category</h2></div><Link href="/categories" className="text-sm font-bold text-emerald-700 hover:underline dark:text-emerald-300">View all <ArrowRight className="ml-1 inline" size={15}/></Link></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{categories.map((category,index)=>{const Icon=categoryIcons[index]||WandSparkles;return <Link key={category.slug} href={"/category/"+category.slug} className="group rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-950/5 dark:border-slate-700 dark:bg-[#142033]"><span className="inline-flex rounded-xl bg-[#edf5ee] p-3 text-[#28704d] dark:bg-emerald-950/50 dark:text-emerald-300"><Icon size={22}/></span><h3 className="mt-4 font-extrabold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">{category.name}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-500 dark:text-slate-400">{category.description}</p><p className="mt-4 text-xs font-bold text-emerald-700 dark:text-emerald-300">{tools.filter(tool=>tool.category===category.slug).length} tools <span className="transition group-hover:translate-x-1 inline-block">→</span></p></Link>})}</div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-20"><div className="overflow-hidden rounded-[2rem] bg-[#173f31] px-7 py-10 text-white md:flex md:items-center md:justify-between md:px-12 md:py-12"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-200">Make room for better work</p><h2 className="mt-3 text-2xl font-black md:text-3xl">Your next task starts here.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100/80">Useful tools, clear workflows, and a calmer way to get everyday things done.</p></div><Link href="/tools" className="mt-7 inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-[#173f31] transition hover:-translate-y-0.5 hover:bg-emerald-50 md:mt-0">Start exploring <ArrowRight size={17}/></Link></div></section>
      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="rounded-[2rem] border border-emerald-100 bg-[#f1f7f1] p-7 dark:border-slate-700 dark:bg-[#142033] md:flex md:items-center md:justify-between md:gap-8 md:p-10">
          <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700 dark:text-emerald-300">Explore beyond free utilities</p><h2 className="mt-3 text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">Discover AI & software tools.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">Browse software for writing, research, design, productivity and marketing. Compare use cases and limitations before choosing.</p></div>
          <Link href="/software" className="mt-6 inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1d5b43] px-5 py-3 font-bold text-white transition hover:bg-[#174a36] md:mt-0">Explore software directory <ArrowRight size={17}/></Link>
        </div>
      </section>
    </main>
  );
}