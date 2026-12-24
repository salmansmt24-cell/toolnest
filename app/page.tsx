import Link from "next/link";
import { ArrowRight, Search, Sparkles, Bot, Palette, PenLine, BookOpen, SearchCheck, Code2, BriefcaseBusiness, LayoutGrid, Scale, ShieldCheck, Globe2, ChartNoAxesCombined, Zap, Rocket, FileText, Heart, Star, Laptop, Send, CheckCircle2 } from "lucide-react";
import { tools } from "@/lib/tools";
import { softwareListings } from "@/lib/software";

const categoryCards = [
 {name:"AI Tools",desc:"AI assistants & automation",href:"/ai-tools",icon:Sparkles,tone:"violet"},
 {name:"SEO Tools",desc:"Improve search visibility",href:"/category/seo",icon:SearchCheck,tone:"green"},
 {name:"Website Tools",desc:"Analyze & optimize websites",href:"/tools/website-tech-analyzer",icon:Globe2,tone:"sky"},
 {name:"Content Tools",desc:"Write, edit & create",href:"/software",icon:Palette,tone:"pink"},
 {name:"Marketing Tools",desc:"Grow your audience",href:"/software/jasper",icon:ChartNoAxesCombined,tone:"amber"},
 {name:"Business Tools",desc:"Work smarter every day",href:"/ai-tools/ai-tools-for-small-business",icon:BriefcaseBusiness,tone:"blue"},
 {name:"Developer Tools",desc:"Build & format faster",href:"/category/developer",icon:Code2,tone:"cyan"},
 {name:"Productivity",desc:"Organize your workflow",href:"/software/notion",icon:LayoutGrid,tone:"orange"},
];
const tones:Record<string,string>={violet:"bg-violet-50 text-violet-700",green:"bg-emerald-50 text-emerald-600",sky:"bg-sky-50 text-sky-600",pink:"bg-pink-50 text-pink-600",amber:"bg-amber-50 text-amber-700",blue:"bg-blue-50 text-blue-700",cyan:"bg-cyan-50 text-cyan-700",orange:"bg-orange-50 text-orange-700"};
const logos:Record<string,string>={chatgpt:"https://cdn.simpleicons.org/openai/10A37F",canva:"https://cdn.simpleicons.org/canva/00C4CC",grammarly:"https://cdn.simpleicons.org/grammarly/15C39A",notion:"https://cdn.simpleicons.org/notion/111111",perplexity:"https://cdn.simpleicons.org/perplexity/1FB8CD",gemini:"https://cdn.simpleicons.org/googlegemini/8E75FF",claude:"https://cdn.simpleicons.org/claude/D97757"};
const guides=[
 {title:"ChatGPT for Beginners: Complete Guide",desc:"Learn how to use ChatGPT effectively with simple steps.",href:"/ai-tools/ai-writing-tools",label:"AI GUIDE",icon:Bot,tone:"emerald"},
 {title:"SEO Tools Guide: Boost Your Website",desc:"Discover practical SEO utilities for your website workflow.",href:"/ai-tools/ai-seo-tools",label:"SEO GUIDE",icon:SearchCheck,tone:"sky"},
 {title:"Canva Tutorial: Design Like a Pro",desc:"Explore design workflows and software for visual content.",href:"/software/canva",label:"DESIGN",icon:Palette,tone:"violet"},
];
const seoTools=["meta-tag-preview","robots-txt-generator","schema-markup-generator"].map(slug=>tools.find(tool=>tool.slug===slug)).filter((tool):tool is NonNullable<typeof tool>=>Boolean(tool));
function BrandMark({slug,name,size="h-12 w-12"}:{slug:string;name:string;size?:string}){return <span className={size+" flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-white p-2.5 shadow-sm"}><img src={logos[slug]} alt={name+" logo"} className="h-full w-full object-contain" loading="lazy"/></span>}
function SectionHeading({icon:Icon,title,description,href,link}:{icon:React.ComponentType<{size?:number;className?:string}>;title:string;description:string;href:string;link:string}){return <div className="site-section-heading"><div><h2 className="flex items-center gap-2"><Icon size={20} className="text-violet-700"/>{title}</h2><p>{description}</p></div><Link href={href}>{link} <ArrowRight size={13} className="inline"/></Link></div>}

export default function Home(){
 const popular=["chatgpt","canva","grammarly","notion","perplexity"].map(slug=>softwareListings.find(item=>item.slug===slug)).filter((item):item is NonNullable<typeof item>=>Boolean(item));
 return <main>
  <section className="tn-hero relative overflow-hidden">
   <div className="site-shell grid min-h-[390px] items-center gap-7 py-9 md:grid-cols-[1.02fr_.98fr] md:py-10">
    <div className="relative z-10">
     <span className="tn-kicker inline-flex items-center gap-1.5"><Rocket size={13}/> Your Ultimate Toolkit</span>
     <h1 className="mt-4 max-w-2xl text-[clamp(39px,4.7vw,59px)] font-black leading-[1.01] tracking-[-.06em] text-slate-950">Discover the Best <span className="block text-violet-700">AI Tools &amp; Software</span></h1>
     <p className="mt-4 max-w-xl text-[15px] leading-6 text-slate-800">Find, compare and explore the most powerful tools for productivity, creativity and business growth — all in one place.</p>
     <form action="/software" method="get" className="tn-search mt-5 flex max-w-[570px] items-center gap-2 rounded-2xl border border-violet-100 bg-white p-2 shadow-[0_12px_35px_-20px_#4523a8]"><Search size={19} className="ml-2 shrink-0 text-slate-500"/><input name="q" aria-label="Search tools and software" placeholder="Search for tools... (e.g. ChatGPT, SEO, Canva)" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"/><button className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800">Search</button></form>
     <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]"><strong className="mr-1 text-slate-800">Popular:</strong>{["ChatGPT","Canva","Grammarly","Notion","Hostinger"].map(name=><Link key={name} href={name==="Hostinger"?"/hosting/hostinger-review":"/software/"+name.toLowerCase()} className="rounded-full border border-white/80 bg-white/75 px-3 py-1.5 font-semibold text-slate-800 hover:border-violet-200 hover:bg-violet-50">{name}</Link>)}</div>
    </div>
    <div className="tn-hero-art relative mx-auto flex min-h-[320px] w-full max-w-[530px] items-center justify-center">
     <div className="absolute inset-4 rounded-full bg-violet-300/55 blur-3xl"/>
     <span className="tn-float tn-float-chat"><BrandMark slug="chatgpt" name="ChatGPT" size="h-[66px] w-[66px]"/></span>
     <span className="tn-float tn-float-gem"><BrandMark slug="gemini" name="Google Gemini" size="h-[58px] w-[58px]"/></span>
     <span className="tn-float tn-float-canva"><BrandMark slug="canva" name="Canva" size="h-[62px] w-[62px]"/></span>
     <span className="tn-float tn-float-notion"><BrandMark slug="notion" name="Notion" size="h-[55px] w-[55px]"/></span>
     <span className="tn-float tn-float-bars"><span className="grid h-[54px] w-[54px] place-items-center rounded-2xl border border-white bg-white text-amber-500 shadow-lg"><ChartNoAxesCombined size={29}/></span></span>
     <span className="tn-rocket"><Rocket size={42} className="rotate-[-32deg] text-orange-500 drop-shadow-md"/></span>
     <div className="tn-laptop relative z-10 w-[82%] pt-5">
      <div className="mx-auto w-[86%] rounded-t-[18px] border-[7px] border-slate-800 bg-slate-900 p-2 shadow-[0_22px_50px_-22px_#2b175caa]">
       <div className="flex min-h-[175px] flex-col items-center justify-center rounded-lg bg-gradient-to-br from-[#4f24c9] via-[#653ce0] to-[#3678e8] text-white">
        <svg viewBox="0 0 64 64" aria-hidden="true" className="h-14 w-14"><path d="M7 29.5 27.5 9.8a6.5 6.5 0 0 1 9 0L57 29.2l-7.3 7.5-17.7-17-17.8 17.1L7 29.5Z" fill="white"/><path d="M14 35.2 32 18.1l18 17.1v17.1H37.8V39.8H26.2v12.5H14V35.2Z" fill="white"/></svg>
        <span className="mt-1 text-3xl font-black tracking-tight">ToolNest</span><span className="mt-1 text-[9px] font-semibold tracking-[.16em] text-white/85">DISCOVER • COMPARE • GROW</span>
       </div>
      </div>
      <div className="relative mx-auto -mt-1 flex h-7 w-full items-start justify-center rounded-b-[22px] bg-gradient-to-b from-slate-200 to-slate-400 shadow-lg"><span className="h-1.5 w-24 rounded-b-lg bg-slate-400"/></div>
     </div>
     <span className="absolute bottom-2 left-[10%] grid h-9 w-9 place-items-center rounded-full bg-white/70 text-violet-400"><Sparkles size={19}/></span>
    </div>
   </div>
  </section>

  <section className="site-shell site-section">
   <SectionHeading icon={LayoutGrid} title="Browse by Category" description="Explore tools across different categories" href="/categories" link="View All Categories"/>
   <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">{categoryCards.map(({name,desc,href,icon:Icon,tone})=><Link key={name} href={href} className="tn-category site-card flex min-h-[126px] flex-col items-center justify-center gap-2 p-3 text-center"><span className={"grid h-11 w-11 place-items-center rounded-2xl "+tones[tone]}><Icon size={23}/></span><span className="text-[12px] font-extrabold text-slate-900">{name}</span><span className="text-[10px] leading-4 text-slate-500">{desc}</span></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <SectionHeading icon={Star} title="Popular Tools" description="Explore popular software and compare their features" href="/software" link="View All Tools"/>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{popular.map(item=><article key={item.slug} className="tn-product site-card flex min-h-[220px] flex-col p-4"><BrandMark slug={item.slug} name={item.name}/><h3 className="mt-2 font-extrabold text-slate-900">{item.name}</h3><p className="mt-1 flex-1 text-xs leading-5 text-slate-600">{item.summary}</p><div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">Explore</span><Link href={"/software/"+item.slug} className="text-xs font-extrabold text-violet-700">View Details <ArrowRight size={12} className="inline"/></Link></div></article>)}</div>
  </section>

  <section className="site-shell site-section">
   <Link href="/software/compare?tools=chatgpt,canva,grammarly,notion" className="tn-compare site-gradient flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-violet-100 px-6 py-6 shadow-sm md:px-9">
    <div className="flex items-center gap-4"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-violet-700 shadow-sm"><Scale size={32}/></span><div><h2 className="text-xl font-black text-slate-950">Compare Tools</h2><p className="mt-1 text-sm text-slate-700">See the differences and choose the best tool for your needs.</p><span className="mt-3 inline-flex rounded-lg bg-violet-700 px-4 py-2 text-xs font-bold text-white">Start Comparison <ArrowRight size={13} className="ml-1 inline"/></span></div></div>
    <div className="flex items-center gap-2"><BrandMark slug="chatgpt" name="ChatGPT" size="h-11 w-11"/><BrandMark slug="claude" name="Claude" size="h-11 w-11"/><BrandMark slug="gemini" name="Gemini" size="h-11 w-11"/><BrandMark slug="canva" name="Canva" size="h-11 w-11"/><BrandMark slug="notion" name="Notion" size="h-11 w-11"/><span className="rounded-full bg-violet-700 px-3 py-2 text-xs font-black text-white">VS</span></div>
   </Link>
  </section>

  <section className="site-shell site-section">
   <SectionHeading icon={BookOpen} title="Guides & Resources" description="Helpful guides, tips and tutorials to get the most out of these tools." href="/blog" link="View All Guides"/>
   <div className="grid gap-3 md:grid-cols-3">{guides.map(guide=><Link key={guide.href} href={guide.href} className="tn-guide site-card flex gap-3 p-3"><div className={"relative grid h-[104px] w-[112px] shrink-0 place-items-center overflow-hidden rounded-xl "+tones[guide.tone]}><div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/50"/><div className="absolute -bottom-7 -left-4 h-20 w-20 rounded-full bg-white/50"/><guide.icon size={39} className="relative z-10"/></div><div className="min-w-0"><span className="text-[9px] font-extrabold tracking-wider text-violet-700">{guide.label}</span><h3 className="mt-1 text-sm font-extrabold leading-5 text-slate-900">{guide.title}</h3><p className="mt-1 text-[11px] leading-4 text-slate-600">{guide.desc}</p><span className="mt-2 inline-flex text-[10px] font-bold text-violet-700">Read More →</span></div></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <SectionHeading icon={ChartNoAxesCombined} title="SEO Tools" description="Practical SEO utilities to support your website workflow" href="/category/seo" link="View All SEO Tools"/>
   <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{seoTools.map((tool,i)=><Link key={tool.slug} href={"/tools/"+tool.slug} className="tn-seo-tool site-card flex min-h-[78px] items-center gap-3 p-3"><span className={"grid h-11 w-11 shrink-0 place-items-center rounded-xl "+["bg-sky-50 text-sky-600","bg-violet-50 text-violet-700","bg-amber-50 text-amber-600"][i]}><FileText size={21}/></span><span className="flex-1"><span className="block text-sm font-bold text-slate-800">{tool.name}</span><span className="mt-1 block text-[11px] text-slate-500">{tool.description}</span></span><ArrowRight size={16} className="text-violet-700"/></Link>)}</div>
  </section>

  <section className="site-shell site-section">
   <SectionHeading icon={Heart} title="Why Explore ToolNest?" description="A practical place to discover tools and make informed choices" href="/about" link="About ToolNest"/>
   <div className="grid gap-3 md:grid-cols-3">
    <div className="tn-feature site-card flex gap-3 p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700"><SearchCheck size={22}/></span><div><h3 className="font-extrabold text-slate-900">Compare with clarity</h3><p className="mt-1 text-xs leading-5 text-slate-600">Review practical use cases, strengths and limitations before choosing software.</p></div></div>
    <div className="tn-feature site-card flex gap-3 p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700"><Globe2 size={22}/></span><div><h3 className="font-extrabold text-slate-900">Visit official websites</h3><p className="mt-1 text-xs leading-5 text-slate-600">Check current product features, availability and pricing directly with providers.</p></div></div>
    <div className="tn-feature site-card flex gap-3 p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck size={22}/></span><div><h3 className="font-extrabold text-slate-900">Useful online utilities</h3><p className="mt-1 text-xs leading-5 text-slate-600">Use browser-based tools for common image, PDF, text and developer tasks.</p></div></div>
   </div>
  </section>

  <section className="site-shell site-section">
   <div className="tn-newsletter flex flex-wrap items-center justify-between gap-5 rounded-2xl px-6 py-7 text-white shadow-sm md:px-9">
    <div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15"><Send size={25}/></span><div><h2 className="text-lg font-black">Stay Updated with ToolNest</h2><p className="mt-1 text-sm text-white/90">Explore the latest tools, guides and useful resources.</p></div></div>
    <Link href="/blog" className="rounded-lg bg-white px-5 py-3 text-xs font-extrabold text-violet-700">Explore Guides <ArrowRight size={13} className="ml-1 inline"/></Link>
   </div>
  </section>
 </main>;
}
