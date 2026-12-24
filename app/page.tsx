import Link from "next/link";
import { ArrowRight, Search, Sparkles, Bot, Palette, PenLine, BookOpen, SearchCheck, Code2, BriefcaseBusiness, LayoutGrid, Scale, WandSparkles, ShieldCheck, Globe2, ChartNoAxesCombined, Zap, Rocket, FileText, Heart } from "lucide-react";
import { tools } from "@/lib/tools";
import { softwareListings } from "@/lib/software";

const categoryCards = [
  {name:"AI Tools",desc:"AI assistants & automation",href:"/ai-tools",icon:Bot,tone:"violet"},
  {name:"SEO Tools",desc:"Improve search visibility",href:"/tools",icon:SearchCheck,tone:"emerald"},
  {name:"Website Tools",desc:"Analyze & optimize websites",href:"/tools/website-tech-analyzer",icon:Globe2,tone:"sky"},
  {name:"Content Tools",desc:"Write, edit & create",href:"/tools",icon:Palette,tone:"pink"},
  {name:"Marketing Tools",desc:"Grow your audience",href:"/software/jasper",icon:ChartNoAxesCombined,tone:"amber"},
  {name:"Business Tools",desc:"Work smarter every day",href:"/ai-tools/ai-tools-for-small-business",icon:BriefcaseBusiness,tone:"blue"},
  {name:"Developer Tools",desc:"Build & format faster",href:"/category/developer",icon:Code2,tone:"slate"},
  {name:"Productivity",desc:"Organize your workflow",href:"/software/notion",icon:LayoutGrid,tone:"orange"},
];
const toneClass:Record<string,string>={violet:"bg-violet-50 text-violet-700",emerald:"bg-emerald-50 text-emerald-700",sky:"bg-sky-50 text-sky-700",pink:"bg-pink-50 text-pink-700",amber:"bg-amber-50 text-amber-700",blue:"bg-blue-50 text-blue-700",slate:"bg-slate-100 text-slate-700",orange:"bg-orange-50 text-orange-700"};
const brandLogos:Record<string,string>={
 chatgpt:"https://upload.wikimedia.org/wikipedia/commons/e/ef/ChatGPT-Logo.svg",
 canva:"https://static.canva.com/web/images/8439b51bb7a19f6e65ce1064bc37c197.svg",
 grammarly:"https://cdn.jsdelivr.net/npm/simple-icons@16.41.0/icons/grammarly.svg",
 notion:"https://cdn.jsdelivr.net/npm/simple-icons@16.41.0/icons/notion.svg",
 perplexity:"https://cdn.jsdelivr.net/npm/simple-icons@16.41.0/icons/perplexity.svg",
};
const guides=[
 {title:"ChatGPT for Beginners: Complete Guide",desc:"Learn how to use ChatGPT effectively with simple steps.",href:"/ai-tools/ai-writing-tools",label:"AI GUIDE",icon:Bot,tone:"emerald"},
 {title:"SEO Tools Guide: Boost Your Website",desc:"Discover practical SEO utilities to improve your workflow.",href:"/ai-tools/ai-seo-tools",label:"SEO GUIDE",icon:SearchCheck,tone:"sky"},
 {title:"Canva Tutorial: Design Like a Pro",desc:"Explore design workflows and software for visual content.",href:"/software/canva",label:"DESIGN",icon:Palette,tone:"violet"},
];
const seoTools=["meta-tag-preview","robots-txt-generator","schema-markup-generator"].map(slug=>tools.find(t=>t.slug===slug)).filter((tool):tool is NonNullable<typeof tool>=>Boolean(tool));
function BrandMark({slug,name,size="h-12 w-12"}:{slug:string;name:string;size?:string}){return <span className={size+" flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-white p-2.5 shadow-sm"}><img src={brandLogos[slug]} alt={name+" logo"} className="h-full w-full object-contain" loading="lazy"/></span>}

export default function Home(){
 const popularSlugs=["chatgpt","canva","grammarly","notion","perplexity"];
 const popular=popularSlugs.map(slug=>softwareListings.find(item=>item.slug===slug)).filter((item):item is NonNullable<typeof item>=>Boolean(item));
 return <main>
  <section className="site-gradient relative overflow-hidden">
   <div className="site-shell grid min-h-[390px] items-center gap-7 py-9 md:grid-cols-[1.02fr_.98fr] md:py-12">
    <div className="relative z-10">
     <span className="site-pill inline-flex items-center gap-1.5 border border-violet-200"><Rocket size={13}/> Your Ultimate Toolkit</span>
     <h1 className="mt-4 max-w-2xl text-[clamp(38px,4.6vw,58px)] font-black leading-[1.02] tracking-[-.06em] text-slate-950">Discover the Best <span className="block text-violet-700">AI Tools &amp; Software</span></h1>
     <p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-700">Find, compare and explore the most powerful tools for productivity, creativity and business growth — all in one place.</p>
     <form action="/software" method="get" className="mt-5 flex max-w-[570px] items-center gap-2 rounded-2xl border border-violet-100 bg-white p-2 shadow-[0_12px_35px_-20px_#4523a8]"><Search size={20} className="ml-2 shrink-0 text-slate-400"/><input name="q" aria-label="Search tools and software" placeholder="Search for tools... (e.g. ChatGPT, SEO, Canva)" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"/><button className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800">Search</button></form>
     <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]"><strong className="mr-1 text-slate-700">Popular:</strong>{["ChatGPT","Canva","Grammarly","Notion"].map(name=><Link key={name} href={"/software/"+name.toLowerCase()} className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 font-semibold text-slate-700 hover:border-violet-200 hover:bg-violet-50">{name}</Link>)}<Link href="/hosting/hostinger-review" className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 font-semibold text-slate-700 hover:border-violet-200 hover:bg-violet-50">Hostinger</Link></div>
    </div>
    <div className="hero-art relative mx-auto flex min-h-[310px] w-full max-w-[530px] items-center justify-center">
     <div className="absolute inset-4 rounded-full bg-violet-300/45 blur-3xl"/>
     <div className="relative w-[86%] rounded-[26px] border border-white/90 bg-white/85 p-3 shadow-[0_28px_65px_-30px_#4523a8aa] backdrop-blur">
      <div className="mb-2 flex items-center justify-between px-1"><span className="text-[10px] font-extrabold tracking-[.18em] text-violet-700">TOOLNEST DISCOVERY</span><span className="rounded-full bg-violet-100 p-2 text-violet-700"><Sparkles size={16}/></span></div>
      <div className="rounded-2xl bg-gradient-to-br from-[#5630d5] via-[#6347dc] to-[#3479e8] p-5 text-white"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-violet-100">Find your next favourite tool</p><p className="mt-1 text-2xl font-black tracking-tight">Work smarter.</p><p className="text-2xl font-black tracking-tight">Create more.</p></div><div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><WandSparkles size={34}/></div></div><div className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs text-slate-400"><Search size={15}/> Search thousands of possibilities</div></div>
      <div className="mt-3 grid grid-cols-4 gap-2">{[Bot,Palette,PenLine,LayoutGrid].map((Icon,i)=><div key={i} className="grid aspect-square place-items-center rounded-xl border border-violet-50 bg-white text-violet-700 shadow-sm"><Icon size={22}/></div>)}</div>
     </div>
     <span className="absolute -left-1 top-5"><BrandMark slug="chatgpt" name="ChatGPT" size="h-14 w-14"/></span><span className="absolute -right-1 top-3"><BrandMark slug="canva" name="Canva" size="h-14 w-14"/></span><span className="absolute -left-2 bottom-1"><BrandMark slug="grammarly" name="Grammarly" size="h-12 w-12"/></span><span className="absolute -right-2 bottom-0"><BrandMark slug="notion" name="Notion" size="h-12 w-12"/></span>
    </div>
   </div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2 className="flex items-center gap-2"><LayoutGrid size={19} className="text-violet-700"/> Browse by Category</h2><p>Explore tools across different categories</p></div><Link href="/categories">View All Categories <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">{categoryCards.map(({name,desc,href,icon:Icon,tone})=><Link key={name} href={href} className="site-card category-tile flex min-h-[126px] flex-col items-center justify-center gap-2 p-3 text-center"><span className={"grid h-11 w-11 place-items-center rounded-2xl "+toneClass[tone]}><Icon size={23}/></span><span className="text-[12px] font-extrabold text-slate-900">{name}</span><span className="text-[10px] leading-4 text-slate-500">{desc}</span></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2 className="flex items-center gap-2"><Sparkles size={19} className="text-amber-500"/> Popular Tools</h2><p>Explore useful software and practical tool guides</p></div><Link href="/software">View All Tools <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{popular.map(item=><article key={item.slug} className="site-card flex min-h-[210px] flex-col p-4"><div className="flex items-center gap-3"><BrandMark slug={item.slug} name={item.name}/><h3 className="font-extrabold text-slate-900">{item.name}</h3></div><p className="mt-3 flex-1 text-xs leading-5 text-slate-600">{item.summary}</p><div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3"><span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-semibold text-violet-700">Explore</span><Link href={"/software/"+item.slug} className="text-xs font-extrabold text-violet-700">View Details <ArrowRight size={12} className="inline"/></Link></div></article>)}</div>
  </section>

  <section className="site-shell site-section">
   <Link href="/software/compare?tools=chatgpt,canva,grammarly,notion" className="compare-banner site-gradient flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-violet-100 px-6 py-6 shadow-sm md:px-9">
    <div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-violet-700 shadow-sm"><Scale size={32}/></span><div><h2 className="text-xl font-black text-slate-950">Compare Tools</h2><p className="mt-1 text-sm text-slate-700">See the differences and choose the best tool for your needs.</p><span className="mt-3 inline-flex rounded-lg bg-violet-700 px-4 py-2 text-xs font-bold text-white">Start Comparison <ArrowRight size={13} className="ml-1 inline"/></span></div></div>
    <div className="flex items-center gap-2"><BrandMark slug="chatgpt" name="ChatGPT" size="h-11 w-11"/><BrandMark slug="grammarly" name="Grammarly" size="h-11 w-11"/><BrandMark slug="canva" name="Canva" size="h-11 w-11"/><BrandMark slug="notion" name="Notion" size="h-11 w-11"/><span className="rounded-full bg-violet-700 px-3 py-2 text-xs font-black text-white">VS</span></div>
   </Link>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2 className="flex items-center gap-2"><BookOpen size={19} className="text-violet-700"/> Guides &amp; Resources</h2><p>Helpful guides, tips and tutorials to make informed decisions.</p></div><Link href="/blog">View All Guides <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid gap-3 md:grid-cols-3">{guides.map(guide=><Link key={guide.href} href={guide.href} className="site-card guide-card flex gap-3 p-3"><div className={"relative grid h-[104px] w-[112px] shrink-0 place-items-center overflow-hidden rounded-xl "+toneClass[guide.tone]}><div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/50"/><div className="absolute -bottom-7 -left-4 h-20 w-20 rounded-full bg-white/50"/><guide.icon size={39} className="relative z-10"/></div><div className="min-w-0"><span className="text-[9px] font-extrabold tracking-wider text-violet-700">{guide.label}</span><h3 className="mt-1 text-sm font-extrabold leading-5 text-slate-900">{guide.title}</h3><p className="mt-1 text-[11px] leading-4 text-slate-600">{guide.desc}</p><span className="mt-2 inline-flex text-[10px] font-bold text-violet-700">Read More →</span></div></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2 className="flex items-center gap-2"><ChartNoAxesCombined size={19} className="text-violet-700"/> SEO Tools</h2><p>Powerful SEO utilities to improve your website workflow</p></div><Link href="/tools">View All SEO Tools <ArrowRight size={13} className="inline"/></Link></div>
   <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{seoTools.map((tool,i)=><Link key={tool.slug} href={"/tools/"+tool.slug} className="site-card flex min-h-[78px] items-center gap-3 p-3"><span className={"grid h-11 w-11 shrink-0 place-items-center rounded-xl "+toneClass[["sky","violet","amber"][i]]}><FileText size={21}/></span><span className="flex-1"><span className="block text-sm font-bold text-slate-800">{tool.name}</span><span className="mt-1 block text-[11px] text-slate-500">{tool.description}</span></span><ArrowRight size={16} className="text-violet-700"/></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <div className="site-section-heading"><div><h2 className="flex items-center gap-2"><Heart size={19} className="text-rose-500"/> Why Explore ToolNest?</h2><p>Practical discovery without inflated ratings or unsupported claims.</p></div></div>
   <div className="grid gap-3 md:grid-cols-3">
    <div className="site-card flex gap-3 p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700"><SearchCheck size={22}/></span><div><h3 className="font-extrabold text-slate-900">Clear comparisons</h3><p className="mt-1 text-xs leading-5 text-slate-600">Review practical use cases, strengths and limitations before choosing software.</p></div></div>
    <div className="site-card flex gap-3 p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700"><Globe2 size={22}/></span><div><h3 className="font-extrabold text-slate-900">Official links</h3><p className="mt-1 text-xs leading-5 text-slate-600">Continue to product websites to confirm current features, availability and pricing.</p></div></div>
    <div className="site-card flex gap-3 p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck size={22}/></span><div><h3 className="font-extrabold text-slate-900">Useful free tools</h3><p className="mt-1 text-xs leading-5 text-slate-600">Use practical browser-based utilities for common image, PDF, text and developer tasks.</p></div></div>
   </div>
  </section>

  <section className="site-shell site-section">
   <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-500 px-6 py-7 text-white shadow-sm md:px-9">
    <div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Zap size={26}/></span><div><h2 className="text-lg font-black">Stay Updated with ToolNest</h2><p className="mt-1 text-sm text-white/85">Explore new tools, practical guides and useful resources.</p></div></div>
    <div className="flex flex-wrap gap-2"><Link href="/blog" className="rounded-lg bg-white px-4 py-2.5 text-xs font-extrabold text-violet-700">Explore Guides</Link><Link href="/contact" className="rounded-lg border border-white/60 px-4 py-2.5 text-xs font-extrabold text-white">Send Feedback</Link></div>
   </div>
  </section>
 </main>;
}
