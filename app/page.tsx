import Link from "next/link";
import { ArrowRight, Search, Sparkles, Bot, Palette, BookOpen, SearchCheck, Code2, BriefcaseBusiness, LayoutGrid, Scale, Globe2, ChartNoAxesCombined, Rocket, FileText, Heart, Star, Send, CheckCircle2, Image as ImageIcon, ShieldCheck, PenLine, BarChart3, FileSearch, Code, Grid2X2, Globe, WandSparkles } from "lucide-react";
import { tools } from "@/lib/tools";
import { softwareListings } from "@/lib/software";

const categoryCards=[
 {name:"AI Tools",desc:"AI assistants & automation",href:"/ai-tools",icon:Sparkles,tone:"violet"},
 {name:"SEO Tools",desc:"Improve search visibility",href:"/category/seo",icon:SearchCheck,tone:"green"},
 {name:"Website Tools",desc:"Analyze & optimize websites",href:"/tools/website-tech-analyzer",icon:Globe2,tone:"sky"},
 {name:"Content Tools",desc:"Write, edit & create",href:"/software",icon:Palette,tone:"pink"},
 {name:"Marketing Tools",desc:"Grow your audience",href:"/software",icon:ChartNoAxesCombined,tone:"amber"},
 {name:"Business Tools",desc:"Work smarter every day",href:"/software",icon:BriefcaseBusiness,tone:"blue"},
 {name:"Developer Tools",desc:"Build & format faster",href:"/tools/json-formatter",icon:Code2,tone:"cyan"},
 {name:"Productivity",desc:"Organize your workflow",href:"/software/notion",icon:LayoutGrid,tone:"orange"},
];
const tones:Record<string,string>={violet:"bg-[#f4eaff] text-[#7745ef]",green:"bg-[#e8faec] text-[#10a84a]",sky:"bg-[#e8f5ff] text-[#1497e8]",pink:"bg-[#fff0f5] text-[#f34b81]",amber:"bg-[#fff3e2] text-[#e28b19]",blue:"bg-[#e8f4ff] text-[#2878d8]",cyan:"bg-[#e8fbff] text-[#1197aa]",orange:"bg-[#f8eaff] text-[#7546e8]"};
const logoPalette:Record<string,string>={chatgpt:"#10a37f",canva:"#00c4cc",grammarly:"#15c39a",notion:"#111111",perplexity:"#20b8c5",gemini:"#4285f4",claude:"#d97757"};
function BrandMark({slug,name,size="md"}:{slug:string;name:string;size?:"sm"|"md"|"lg"}) {
 const dim=size==="lg"?"h-[62px] w-[62px]":size==="sm"?"h-[42px] w-[42px]":"h-[54px] w-[54px]";
 return <span className={"tn-brandmark "+dim} aria-label={name+" logo"}>
  {slug==="chatgpt"&&<svg viewBox="0 0 48 48" role="img" aria-label="OpenAI"><g fill="none" stroke={logoPalette.chatgpt} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 8.5a8 8 0 0 1 13.5 5.7l4.4 2.5a8 8 0 0 1-2.2 14.8v5.1a8 8 0 0 1-13.6 5.6l-4.4-2.5a8 8 0 0 1-11.3-9.2l-4.4-2.5a8 8 0 0 1 2.2-14.8V8.1a8 8 0 0 1 13.6-5.6Z" transform="translate(3 2) scale(.88)"/><path d="m17 14 14 8v12M10 27l14 8 14-8M17 14v12l-7 4"/></g></svg>}
  {slug==="canva"&&<span className="tn-canva-word">Canva</span>}
  {slug==="grammarly"&&<span className="tn-grammarly">G</span>}
  {slug==="notion"&&<span className="tn-notion">N</span>}
  {slug==="perplexity"&&<svg viewBox="0 0 48 48" role="img" aria-label="Perplexity"><g fill="none" stroke={logoPalette.perplexity} strokeWidth="2.5" strokeLinejoin="round"><path d="M24 3v42M3 24h42M9 9l30 30M39 9 9 39M17 10h14v28H17z"/><path d="M17 17 8 24l9 7M31 17l9 7-9 7"/></g></svg>}
  {slug==="gemini"&&<svg viewBox="0 0 48 48" role="img" aria-label="Google Gemini"><defs><linearGradient id="geminiMark" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#4285f4"/><stop offset=".48" stopColor="#9b72cb"/><stop offset="1" stopColor="#fbbc04"/></linearGradient></defs><path d="M24 3C27 14 34 21 45 24 34 27 27 34 24 45 21 34 14 27 3 24 14 21 21 14 24 3Z" fill="url(#geminiMark)"/></svg>}
  {slug==="claude"&&<svg viewBox="0 0 48 48" role="img" aria-label="Claude"><g fill={logoPalette.claude} transform="translate(24 24)">{Array.from({length:12},(_,i)=><rect key={i} x="-2" y="-21" width="4" height="12" rx="2" transform={"rotate("+(i*30)+")"}/>)}</g></svg>}
 </span>;
}
function SectionHeading({icon:Icon,title,description,href,link}:{icon:React.ComponentType<{size?:number;className?:string}>;title:string;description:string;href:string;link:string}){return <div className="tn-section-heading"><div><h2><Icon size={21}/>{title}</h2><p>{description}</p></div><Link href={href}>{link} <ArrowRight size={14}/></Link></div>}
const guides=[
 {title:"ChatGPT for Beginners: Complete Guide",desc:"Learn how to use ChatGPT effectively with simple steps.",href:"/ai-tools/ai-writing-tools",label:"AI GUIDE",kind:"chatgpt"},
 {title:"SEO Tools Guide: Boost Your Website",desc:"Discover practical SEO utilities for your website workflow.",href:"/category/seo",label:"SEO GUIDE",kind:"seo"},
 {title:"Canva Tutorial: Design Like a Pro",desc:"Explore design workflows and software for visual content.",href:"/software/canva",label:"DESIGN",kind:"canva"},
];
const seoTiles=[
 {name:"Meta Tag Preview",slug:"meta-tag-preview",icon:FileText,tone:"sky",active:true},
 {name:"Keyword Density",slug:"",icon:Search,tone:"green",active:false},
 {name:"Sitemap Generator",slug:"",icon:Grid2X2,tone:"blue",active:false},
 {name:"Robots.txt Generator",slug:"robots-txt-generator",icon:ShieldCheck,tone:"violet",active:true},
 {name:"Schema Markup Generator",slug:"schema-markup-generator",icon:Code,tone:"orange",active:true},
 {name:"SERP Preview",slug:"",icon:FileSearch,tone:"sky",active:false},
 {name:"Broken Link Checker",slug:"",icon:CheckCircle2,tone:"amber",active:false},
];
export default function Home(){
 const popular=["chatgpt","canva","grammarly","notion","perplexity"].map(slug=>softwareListings.find(item=>item.slug===slug)).filter((item):item is NonNullable<typeof item>=>Boolean(item));
 return <main className="tn-home">
  <section className="tn-hero">
   <div className="site-shell tn-hero-inner">
    <div className="tn-hero-copy">
     <span className="tn-kicker"><Rocket size={14}/> Your Ultimate Toolkit</span>
     <h1>Discover the Best<br/><span>AI Tools</span> &amp; Software</h1>
     <p>Find, compare and explore the most powerful tools for productivity,<br className="hidden lg:block"/> creativity and business growth – all in one place.</p>
     <form action="/software" method="get" className="tn-search"><Search size={18}/><input name="q" aria-label="Search tools and software" placeholder="Search for tools... (e.g. ChatGPT, SEO, Canva)"/><button>Search</button></form>
     <div className="tn-popular"><b>Popular:</b>{["ChatGPT","Canva","Grammarly","Notion","Hostinger"].map(name=><Link key={name} href={name==="Hostinger"?"/hosting":"/software/"+name.toLowerCase()}>{name}</Link>)}</div>
    </div>
    <div className="tn-hero-art" aria-label="ToolNest laptop illustration surrounded by popular software logos">
     <div className="tn-orb tn-orb-one"/><div className="tn-orb tn-orb-two"/>
     <span className="tn-float tn-float-chat"><BrandMark slug="chatgpt" name="ChatGPT" size="lg"/></span>
     <span className="tn-float tn-float-gem"><BrandMark slug="gemini" name="Google Gemini" size="lg"/></span>
     <span className="tn-float tn-float-canva"><BrandMark slug="canva" name="Canva" size="lg"/></span>
     <span className="tn-float tn-float-notion"><BrandMark slug="notion" name="Notion" size="lg"/></span>
     <span className="tn-float tn-float-bars"><span className="tn-analytics"><BarChart3 size={28}/></span></span>
     <span className="tn-float tn-float-rocket"><Rocket size={43}/></span>
     <div className="tn-laptop"><div className="tn-screen"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 29.5 27.5 9.8a6.5 6.5 0 0 1 9 0L57 29.2l-7.3 7.5-17.7-17-17.8 17.1L7 29.5Z" fill="white"/><path d="M14 35.2 32 18.1l18 17.1v17.1H37.8V39.8H26.2v12.5H14V35.2Z" fill="white"/></svg><strong>ToolNest</strong></div><div className="tn-laptop-base"><span/></div></div>
     <Sparkles className="tn-spark tn-spark-a"/><Sparkles className="tn-spark tn-spark-b"/>
    </div>
   </div>
  </section>
  <section className="site-shell tn-section pt-0">
   <div className="grid gap-4 rounded-3xl border border-violet-200 bg-gradient-to-r from-[#f5f0ff] via-white to-[#eee7ff] p-6 dark:border-violet-900 dark:from-[#1b1530] dark:via-[#171326] dark:to-[#21183a] md:grid-cols-[1fr_auto] md:items-center md:p-8">
    <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-violet-700 dark:text-violet-300">For client projects</p><h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 dark:text-white">Find website ideas. Check files for threats.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Explore real website references by project category, or scan a file with the ClamAV security tool.</p></div>
    <div className="flex flex-wrap gap-2"><Link href="/website-inspiration" className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white hover:bg-violet-800">Website Reference Finder <ArrowRight size={15}/></Link><Link href="/file-virus-scanner" className="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-white px-4 py-3 text-sm font-bold text-violet-800 hover:bg-violet-50 dark:border-violet-800 dark:bg-[#211a36] dark:text-violet-200">File Virus Scanner <ShieldCheck size={15}/></Link></div>
   </div>
  </section>
  <section className="site-shell tn-section">
   <SectionHeading icon={LayoutGrid} title="Browse by Category" description="Explore tools across different categories" href="/categories" link="View All Categories"/>
   <div className="tn-categories">{categoryCards.map(({name,desc,href,icon:Icon,tone})=><Link key={name} href={href} className={"tn-category "+tone}><Icon size={24}/><b>{name}</b><small>{desc}</small></Link>)}</div>
  </section>
  <section className="site-shell tn-section">
   <SectionHeading icon={Star} title="Popular Tools" description="Most loved and trusted tools by our community" href="/software" link="View All Tools"/>
   <div className="tn-products">{popular.map(item=><article key={item.slug} className="tn-product"><BrandMark slug={item.slug} name={item.name}/><h3>{item.name}</h3><p>{item.summary}</p><div className="tn-product-bottom"><span className="tn-free">Explore</span><Link href={"/software/"+item.slug}>View Details <ArrowRight size={13}/></Link></div></article>)}</div>
  </section>
  <section className="site-shell tn-section tn-compare-wrap">
   <Link href="/software/compare?tools=chatgpt,canva,grammarly,notion" className="tn-compare"><span className="tn-compare-icon"><Scale size={47}/></span><span className="tn-compare-copy"><b>Compare Tools</b><small>See the differences and choose the best tool for your needs.</small><em>Start Comparison <ArrowRight size={14}/></em></span><span className="tn-compare-logos"><BrandMark slug="chatgpt" name="ChatGPT"/><BrandMark slug="claude" name="Claude"/><BrandMark slug="gemini" name="Gemini"/><BrandMark slug="canva" name="Canva"/><BrandMark slug="notion" name="Notion"/><i>VS</i></span></Link>
  </section>
  <section className="site-shell tn-section">
   <SectionHeading icon={BookOpen} title="Guides & Resources" description="Helpful guides, tips and tutorials to get the most out of these tools." href="/blog" link="View All Guides"/>
   <div className="tn-guides">{guides.map(g=><Link href={g.href} key={g.title} className="tn-guide"><span className={"tn-guide-art "+g.kind}>{g.kind==="chatgpt"?<><div className="tn-mini-laptop"><BrandMark slug="chatgpt" name="ChatGPT"/></div></>:g.kind==="seo"?<><span className="tn-seo-glass"><Search size={38}/></span><b>SEO</b></>:<><div className="tn-mini-laptop canva"><BrandMark slug="canva" name="Canva"/></div></>}</span><span className="tn-guide-copy"><small>{g.label}</small><b>{g.title}</b><span>{g.desc}</span><em>Read More <ArrowRight size={12}/></em></span></Link>)}</div>
  </section>
  <section className="site-shell tn-section">
   <SectionHeading icon={ChartNoAxesCombined} title="SEO Tools" description="Powerful SEO utilities to improve your website performance" href="/category/seo" link="View All SEO Tools"/>
   <div className="tn-seo-grid">{seoTiles.map(({name,slug,icon:Icon,tone,active})=>{const content=<><span className={"tn-seo-icon "+tone}><Icon size={20}/></span><b>{name}</b>{!active&&<small>Coming soon</small>}</>;return active?<Link key={name} href={"/tools/"+slug} className="tn-seo-tile">{content}</Link>:<div key={name} className="tn-seo-tile inactive" aria-disabled="true">{content}</div>})}</div>
  </section>
  <section className="site-shell tn-section">
   <SectionHeading icon={Heart} title="Explore ToolNest" description="Discover tools, compare options and learn how to use them." href="/about" link="About ToolNest"/>
   <div className="tn-benefits"><article><span><SearchCheck size={23}/></span><b>Discover useful tools</b><p>Explore software and browser-based utilities for everyday tasks.</p></article><article><span><Scale size={23}/></span><b>Compare your options</b><p>Review practical use cases, strengths and considerations before choosing.</p></article><article><span><BookOpen size={23}/></span><b>Learn with guides</b><p>Find helpful resources to make better use of digital tools.</p></article></div>
  </section>

  <section className="site-shell tn-section tn-file-scan-wrap">
   <Link href="/file-virus-scanner" className="tn-file-scan-banner">
    <span className="tn-file-scan-icon"><ShieldCheck size={27}/></span>
    <span className="tn-file-scan-copy"><b>File Virus Scanner</b><small>Check documents and archives with a ClamAV-powered malware scan.</small></span>
    <span className="tn-file-scan-cta">Scan a file <ArrowRight size={15}/></span>
   </Link>
  </section>
  <section className="site-shell tn-section tn-newsletter-wrap"><div className="tn-newsletter"><span className="tn-news-icon"><Send size={31}/></span><span className="tn-news-copy"><b>Stay Updated with ToolNest</b><small>Get the latest tools, guides and tips straight to your inbox.</small></span><Link href="/blog">Explore Guides <ArrowRight size={14}/></Link><span className="tn-envelope" aria-hidden="true">✉</span></div></section>
 </main>;
}
