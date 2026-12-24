import Link from "next/link";
import { ArrowRight, Search, Sparkles, Bot, Palette, PenLine, BookOpen, SearchCheck, Code2, BriefcaseBusiness, LayoutGrid, Scale, WandSparkles, ShieldCheck } from "lucide-react";
import { categories, tools } from "@/lib/tools";
import { softwareListings } from "@/lib/software";

const categoryIcons=[Sparkles,SearchCheck,Globe2Icon,PenLine,Bot];
function Globe2Icon(){return <SearchCheck size={22}/>;}
const categoryTones=["bg-violet-50 text-violet-700","bg-emerald-50 text-emerald-700","bg-sky-50 text-sky-700","bg-pink-50 text-pink-700","bg-amber-50 text-amber-700"];
const guides=[
 {title:"AI Writing Tools: How to Choose",desc:"Compare assistants for drafting, editing and everyday writing.",href:"/ai-tools/ai-writing-tools",label:"AI WRITING"},
 {title:"AI Tools for Small Businesses",desc:"Explore practical AI workflows for marketing and operations.",href:"/ai-tools/ai-tools-for-small-business",label:"BUSINESS"},
 {title:"AI SEO Tools Guide",desc:"Understand keyword research and content optimisation software.",href:"/ai-tools/ai-seo-tools",label:"SEO GUIDE"}
];
const seoTools=["meta-tag-preview","robots-txt-generator","schema-markup-generator"].map(slug=>tools.find(t=>t.slug===slug)).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));
export default function Home(){
 const popular=softwareListings.slice(0,5);
 return <main>
  <section className="site-gradient relative overflow-hidden">
   <div className="site-shell grid min-h-[300px] items-center gap-8 py-9 md:grid-cols-[1.05fr_.95fr] md:py-12">
    <div className="relative z-10">
     <span className="site-pill inline-flex items-center gap-1.5 border border-violet-200"><Sparkles size={13}/> Your Ultimate Toolkit</span>
     <h1 className="mt-4 max-w-2xl text-[clamp(36px,4.7vw,54px)] font-black leading-[1.02] tracking-[-.055em] text-slate-950">Discover the Best <span className="block text-violet-700">AI Tools & Software</span></h1>
     <p className="mt-4 max-w-xl text-[15px] leading-6 text-slate-700">Find, compare and explore useful tools for productivity, creativity and business growth — all in one place.</p>
     <Link href="/tools" className="mt-5 flex max-w-[560px] items-center gap-3 rounded-xl border border-violet-100 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm hover:border-violet-300"><Search size={18}/><span className="flex-1">Search for tools... (e.g. ChatGPT, SEO, Canva)</span><span className="rounded-lg bg-violet-700 px-4 py-2 font-bold text-white">Search</span></Link>
     <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]"><strong className="mr-1 text-slate-700">Popular:</strong>{["ChatGPT","Canva","Grammarly","Notion","Hostinger"].map(x=><Link key={x} href={x==="Hostinger"?"/hosting":"/software"} className="rounded-full bg-white/80 px-3 py-1.5 font-semibold text-slate-700 hover:bg-violet-100">{x}</Link>)}</div>
    </div>
    <div className="relative mx-auto flex min-h-[270px] w-full max-w-[500px] items-center justify-center">
     <div className="absolute inset-4 rounded-full bg-violet-300/30 blur-3xl"/>
     <div className="relative w-[86%] rounded-[28px] border border-white bg-white/75 p-5 shadow-[0_25px_60px_-25px_#5426c866] backdrop-blur">
      <div className="mb-4 flex items-center justify-between"><span className="text-xs font-extrabold tracking-widest text-violet-700">TOOLNEST WORKSPACE</span><span className="rounded-full bg-violet-100 p-2 text-violet-700"><Sparkles size={18}/></span></div>
      <div className="rounded-2xl bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-600 p-7 text-center text-white shadow-lg"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><WandSparkles size={34}/></div><p className="mt-3 text-3xl font-black tracking-tight">ToolNest</p><p className="mt-1 text-xs text-violet-100">Discover • Compare • Grow</p></div>
      <div className="mt-4 grid grid-cols-4 gap-2">{[Bot,Palette,PenLine,LayoutGrid].map((Icon,i)=><div key={i} className="grid aspect-square place-items-center rounded-xl bg-white text-violet-700 shadow-sm"><Icon size={22}/></div>)}</div>
     </div>
     <span className="absolute left-1 top-2 grid h-14 w-14 place-items-center rounded-2xl bg-white text-emerald-600 shadow-lg"><Bot size={31}/></span><span className="absolute right-1 top-1 grid h-14 w-14 place-items-center rounded-2xl bg-white text-blue-600 shadow-lg"><Palette size={29}/></span><span className="absolute -left-1 bottom-2 grid h-12 w-12 place-items-center rounded-2xl bg-white text-amber-600 shadow-lg"><BriefcaseBusiness size={25}/></span><span className="absolute -right-1 bottom-0 grid h-12 w-12 place-items-center rounded-2xl bg-white text-slate-800 shadow-lg"><LayoutGrid size={25}/></span>
    </div>
   </div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>▦ Browse by Category</h2><p>Explore tools across different categories</p></div><Link href="/categories">View All Categories →</Link></div>
   <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{categories.map((c,i)=>{const Icon=categoryIcons[i]||WandSparkles;return <Link key={c.slug} href={"/category/"+c.slug} className={"site-card flex min-h-[105px] flex-col items-center justify-center gap-2 p-4 text-center "+categoryTones[i%categoryTones.length]}><Icon size={25}/><span className="text-xs font-extrabold text-slate-900">{c.name}</span><span className="text-[10px] text-slate-500">{tools.filter(t=>t.category===c.slug).length} tools</span></Link>})}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>⭐ Popular Tools & Software</h2><p>Explore well-known products and practical software guides</p></div><Link href="/software">View All Software →</Link></div>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{popular.map((item,i)=><article key={item.slug} className="site-card flex min-h-[190px] flex-col p-4"><div className={"grid h-12 w-12 place-items-center rounded-2xl text-xl font-black "+["bg-emerald-50 text-emerald-700","bg-sky-50 text-sky-700","bg-violet-50 text-violet-700","bg-slate-100 text-slate-800","bg-amber-50 text-amber-700"][i]}>{item.name.slice(0,1)}</div><h3 className="mt-2 font-extrabold text-slate-900">{item.name}</h3><p className="mt-1 flex-1 text-xs leading-5 text-slate-600">{item.summary}</p><div className="mt-3 flex items-center justify-between gap-2"><span className="site-pill">View guide</span><Link href={"/software/"+item.slug} className="text-xs font-extrabold text-violet-700">View Details →</Link></div></article>)}</div>
  </section>

  <section className="site-shell site-section">
   <Link href="/software/compare?tools=chatgpt,claude" className="site-gradient flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-violet-100 px-6 py-6 shadow-sm md:px-10"><div className="flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-violet-700 shadow-sm"><Scale size={36}/></span><div><h2 className="text-xl font-black text-slate-950">Compare Tools</h2><p className="mt-1 text-sm text-slate-700">See the differences and compare software side by side.</p><span className="mt-3 inline-flex rounded-lg bg-violet-700 px-4 py-2 text-xs font-bold text-white">Start Comparison →</span></div></div><div className="flex items-center gap-2 text-violet-700"><Bot size={31}/><span className="text-lg font-black">VS</span><Sparkles size={31}/><ArrowRight size={24}/></div></Link>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>▣ Guides & Resources</h2><p>Helpful guides, tips and tutorials to make informed decisions.</p></div><Link href="/ai-tools">View All Guides →</Link></div>
   <div className="grid gap-3 md:grid-cols-3">{guides.map((g,i)=><Link key={g.href} href={g.href} className="site-card flex gap-3 p-3"><div className={"grid h-24 w-24 shrink-0 place-items-center rounded-xl "+["bg-emerald-50 text-emerald-700","bg-sky-50 text-sky-700","bg-violet-50 text-violet-700"][i]}>{[Bot,SearchCheck,Palette].map((Icon,j)=>i===j?<Icon key={j} size={38}/>:null)}</div><div className="min-w-0"><span className="text-[9px] font-extrabold tracking-wider text-violet-700">{g.label}</span><h3 className="mt-1 text-sm font-extrabold leading-5 text-slate-900">{g.title}</h3><p className="mt-1 text-[11px] leading-4 text-slate-600">{g.desc}</p><span className="mt-2 inline-flex text-[10px] font-bold text-violet-700">Read more →</span></div></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>↗ SEO Tools</h2><p>Free utilities to prepare and review website SEO elements.</p></div><Link href="/tools">View All SEO Tools →</Link></div>
   <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{seoTools.map((tool,i)=><Link key={tool.slug} href={"/tools/"+tool.slug} className="site-card flex items-center gap-3 p-3"><span className={"grid h-10 w-10 shrink-0 place-items-center rounded-xl "+categoryTones[(i+1)%categoryTones.length]}><SearchCheck size={20}/></span><span className="text-xs font-bold leading-4 text-slate-800">{tool.name}</span></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-gradient flex flex-wrap items-center justify-between gap-5 rounded-2xl px-6 py-7 md:px-9"><div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-violet-700"><ShieldCheck size={27}/></span><div><h2 className="text-lg font-black text-slate-950">Clear information. Practical choices.</h2><p className="mt-1 text-sm text-slate-700">We aim to explain features, limitations and pricing checks without unsupported claims.</p></div></div><Link href="/about" className="rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-bold text-white">About ToolNest →</Link></div>
  </section>
 </main>;
}
