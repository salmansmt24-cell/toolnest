import Link from "next/link";
import { ArrowRight, Search, Sparkles, Bot, Palette, PenLine, BookOpen, SearchCheck, Code2, BriefcaseBusiness, LayoutGrid, Scale, WandSparkles, ShieldCheck, Globe2, Image, FileText, ChartNoAxesCombined, Zap, Layers3 } from "lucide-react";
import { tools } from "@/lib/tools";
import { softwareListings } from "@/lib/software";

const categoryCards = [
 {name:"AI Tools",desc:"AI assistants & automation",href:"/ai-tools",icon:Bot,tone:"violet"},
 {name:"SEO Tools",desc:"Improve search visibility",href:"/tools",icon:SearchCheck,tone:"emerald"},
 {name:"Website Tools",desc:"Analyze & optimize websites",href:"/tools/website-tech-analyzer",icon:Globe2,tone:"sky"},
 {name:"Content Tools",desc:"Write, edit & create",href:"/tools",icon:PenLine,tone:"pink"},
 {name:"Marketing Tools",desc:"Grow your audience",href:"/software/jasper",icon:ChartNoAxesCombined,tone:"amber"},
 {name:"Business Tools",desc:"Work smarter every day",href:"/ai-tools/ai-tools-for-small-business",icon:BriefcaseBusiness,tone:"blue"},
 {name:"Developer Tools",desc:"Build & format faster",href:"/category/developer",icon:Code2,tone:"slate"},
 {name:"Productivity",desc:"Organize your workflow",href:"/software/notion",icon:Layers3,tone:"orange"},
];
const toneClass:Record<string,string>={violet:"bg-violet-50 text-violet-700",emerald:"bg-emerald-50 text-emerald-700",sky:"bg-sky-50 text-sky-700",pink:"bg-pink-50 text-pink-700",amber:"bg-amber-50 text-amber-700",blue:"bg-blue-50 text-blue-700",slate:"bg-slate-100 text-slate-700",orange:"bg-orange-50 text-orange-700"};
const brandIcons:Record<string,string>={chatgpt:"https://cdn.simpleicons.org/openai/111827",claude:"https://cdn.simpleicons.org/anthropic/111827",gemini:"https://cdn.simpleicons.org/googlegemini/4285F4",perplexity:"https://cdn.simpleicons.org/perplexity/111827",canva:"https://cdn.simpleicons.org/canva/00C4CC"};
const guides=[
 {title:"AI Writing Tools: How to Choose",desc:"Compare assistants for drafting, editing and everyday writing.",href:"/ai-tools/ai-writing-tools",label:"AI WRITING",icon:PenLine,tone:"emerald"},
 {title:"AI Tools for Small Businesses",desc:"Explore practical AI workflows for marketing and operations.",href:"/ai-tools/ai-tools-for-small-business",label:"BUSINESS",icon:BriefcaseBusiness,tone:"sky"},
 {title:"AI SEO Tools Guide",desc:"Understand keyword research and content optimisation software.",href:"/ai-tools/ai-seo-tools",label:"SEO GUIDE",icon:SearchCheck,tone:"violet"}
];
const seoTools=["meta-tag-preview","robots-txt-generator","schema-markup-generator"].map(slug=>tools.find(t=>t.slug===slug)).filter((tool):tool is NonNullable<typeof tool>=>Boolean(tool));
export default function Home(){
 const popular=softwareListings.slice(0,5);
 return <main>
  <section className="site-gradient relative overflow-hidden">
   <div className="site-shell grid min-h-[390px] items-center gap-8 py-10 md:grid-cols-[1.05fr_.95fr] md:py-14">
    <div className="relative z-10">
     <span className="site-pill inline-flex items-center gap-1.5 border border-violet-200"><Sparkles size={13}/> Your Ultimate Toolkit</span>
     <h1 className="mt-5 max-w-2xl text-[clamp(38px,4.8vw,58px)] font-black leading-[1.02] tracking-[-.06em] text-slate-950">Discover the Best <span className="block text-violet-700">AI Tools &amp; Software</span></h1>
     <p className="mt-5 max-w-xl text-[15px] leading-7 text-slate-700">Find, compare and explore the best tools for productivity, creativity and business growth — all in one place.</p>
     <form action="/software" className="mt-6 flex max-w-[570px] items-center gap-2 rounded-2xl border border-violet-100 bg-white p-2 shadow-[0_12px_35px_-20px_#4523a8]">
      <Search size={20} className="ml-2 shrink-0 text-slate-400"/><input name="q" aria-label="Search tools and software" placeholder="Search for tools... (e.g. ChatGPT, SEO, Canva)" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"/><button className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800">Search</button>
     </form>
     <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]"><strong className="mr-1 text-slate-700">Popular:</strong>{["ChatGPT","Canva","Grammarly","Notion","Perplexity"].map(x=><Link key={x} href="/software" className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 font-semibold text-slate-700 hover:border-violet-200 hover:bg-violet-50">{x}</Link>)}</div>
    </div>
    <div className="hero-art relative mx-auto flex min-h-[300px] w-full max-w-[510px] items-center justify-center">
     <div className="absolute inset-5 rounded-full bg-violet-300/40 blur-3xl"/>
     <div className="relative w-[88%] rounded-[28px] border border-white/90 bg-white/80 p-4 shadow-[0_28px_65px_-30px_#4523a8aa] backdrop-blur">
      <div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-extrabold tracking-[.18em] text-violet-700">TOOLNEST DISCOVERY</span><span className="rounded-full bg-violet-100 p-2 text-violet-700"><Sparkles size={17}/></span></div>
      <div className="rounded-2xl bg-gradient-to-br from-[#5630d5] via-[#6347dc] to-[#3479e8] p-6 text-white">
       <div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-violet-100">Find your next favourite tool</p><p className="mt-1 text-2xl font-black tracking-tight">Work smarter.</p><p className="text-2xl font-black tracking-tight">Create more.</p></div><div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/15"><WandSparkles size={38}/></div></div>
       <div className="mt-5 flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs text-slate-400"><Search size={15}/> Search thousands of possibilities</div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">{[Bot,Palette,PenLine,LayoutGrid].map((Icon,i)=><div key={i} className="grid aspect-square place-items-center rounded-xl border border-violet-50 bg-white text-violet-700 shadow-sm"><Icon size={22}/></div>)}</div>
     </div>
     <span className="absolute -left-1 top-5 grid h-14 w-14 place-items-center rounded-2xl bg-white text-emerald-600 shadow-lg"><Bot size={30}/></span><span className="absolute -right-1 top-3 grid h-14 w-14 place-items-center rounded-2xl bg-white text-blue-600 shadow-lg"><Palette size={29}/></span><span className="absolute -left-2 bottom-1 grid h-12 w-12 place-items-center rounded-2xl bg-white text-amber-600 shadow-lg"><BriefcaseBusiness size={25}/></span><span className="absolute -right-2 bottom-0 grid h-12 w-12 place-items-center rounded-2xl bg-white text-violet-700 shadow-lg"><LayoutGrid size={25}/></span>
    </div>
   </div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>Browse by Category</h2><p>Explore tools across different categories</p></div><Link href="/categories">View All Categories <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{categoryCards.map(({name,desc,href,icon:Icon,tone})=><Link key={name} href={href} className="site-card category-tile flex min-h-[132px] flex-col items-center justify-center gap-2 p-4 text-center"><span className={"grid h-12 w-12 place-items-center rounded-2xl "+toneClass[tone]}><Icon size={25}/></span><span className="text-sm font-extrabold text-slate-900">{name}</span><span className="text-[11px] text-slate-500">{desc}</span></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>Popular Tools &amp; Software</h2><p>Discover popular products and practical software guides</p></div><Link href="/software">View All Software <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{popular.map(item=><article key={item.slug} className="site-card flex min-h-[210px] flex-col p-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-100 bg-white p-2.5 shadow-sm"><img src={brandIcons[item.slug]||""} alt={item.name+" official logo"} className="h-full w-full object-contain" loading="lazy"/></div><h3 className="mt-3 font-extrabold text-slate-900">{item.name}</h3><p className="mt-1 flex-1 text-xs leading-5 text-slate-600">{item.summary}</p><div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3"><span className="text-[10px] font-semibold text-slate-500">Official website</span><Link href={"/software/"+item.slug} className="text-xs font-extrabold text-violet-700">View Details →</Link></div></article>)}</div>
  </section>

  <section className="site-shell site-section">
   <Link href="/software/compare?tools=chatgpt,claude" className="compare-banner site-gradient flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-violet-100 px-6 py-7 shadow-sm md:px-10"><div className="flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-violet-700 shadow-sm"><Scale size={36}/></span><div><h2 className="text-xl font-black text-slate-950">Compare Tools</h2><p className="mt-1 text-sm text-slate-700">Compare features and find the right software for your needs.</p><span className="mt-3 inline-flex rounded-lg bg-violet-700 px-4 py-2 text-xs font-bold text-white">Start Comparing <ArrowRight size={13} className="ml-1 inline"/></span></div></div><div className="flex items-center gap-3 text-violet-700"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white shadow-sm"><Bot size={27}/></span><span className="text-lg font-black">VS</span><span className="grid h-12 w-12 place-items-center rounded-xl bg-white shadow-sm"><Sparkles size={27}/></span></div></Link>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>Guides &amp; Resources</h2><p>Helpful guides, tips and tutorials to make informed decisions.</p></div><Link href="/ai-tools">View All Guides <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid gap-3 md:grid-cols-3">{guides.map(g=><Link key={g.href} href={g.href} className="site-card guide-card flex gap-4 p-4"><div className={"grid h-24 w-24 shrink-0 place-items-center rounded-2xl "+toneClass[g.tone]}><g.icon size={38}/></div><div className="min-w-0"><span className="text-[9px] font-extrabold tracking-wider text-violet-700">{g.label}</span><h3 className="mt-1 text-sm font-extrabold leading-5 text-slate-900">{g.title}</h3><p className="mt-1 text-[11px] leading-4 text-slate-600">{g.desc}</p><span className="mt-2 inline-flex text-[10px] font-bold text-violet-700">Read guide →</span></div></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2>Free SEO Tools</h2><p>Useful utilities to prepare and review website SEO elements.</p></div><Link href="/tools">Explore All Tools <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{seoTools.map((tool,i)=><Link key={tool.slug} href={"/tools/"+tool.slug} className="site-card flex items-center gap-3 p-4"><span className={"grid h-11 w-11 shrink-0 place-items-center rounded-xl "+toneClass[["emerald","sky","violet"][i]]}><SearchCheck size={21}/></span><span className="flex-1"><span className="block text-sm font-bold text-slate-800">{tool.name}</span><span className="mt-1 block text-[11px] text-slate-500">{tool.description}</span></span><ArrowRight size={16} className="text-violet-700"/></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-gradient flex flex-wrap items-center justify-between gap-5 rounded-2xl px-6 py-7 md:px-9"><div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-violet-700"><ShieldCheck size={27}/></span><div><h2 className="text-lg font-black text-slate-950">Clear information. Practical choices.</h2><p className="mt-1 text-sm text-slate-700">Explore tools with transparent descriptions, useful comparisons and official links.</p></div></div><Link href="/about" className="rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-bold text-white">About ToolNest →</Link></div>
  </section>
 </main>;
}
