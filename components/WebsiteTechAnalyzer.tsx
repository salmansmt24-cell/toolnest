"use client";

import { useState, type FormEvent } from "react";
import { Search, Globe2, ShieldCheck, Gauge, Code2, Megaphone, Server, Copy, Download, ExternalLink, ChevronDown, AlertTriangle, CheckCircle2, CircleHelp, Link2, Clock3, Info, Lightbulb, Monitor, LockKeyhole, BarChart3, Zap, X } from "lucide-react";

type Finding = { name: string; status: "detected" | "possible" | "not-detected" | "good" | "warning"; detail: string; evidence?: string };
type Section = { title: string; items: Finding[] };
type Report = {
  scanMode?: "full" | "limited"; linkAnalysis?: {total:number;internal:number;external:number;nofollow:number;links:{url:string;type:string;anchor:string;rel:string}[]}; linkAudit?: {checked:number;ok:number;redirects:number;broken:number;blocked:number;unknown:number;results:{url:string;status:number|null;finalUrl:string;redirects:number;state:"ok"|"redirect"|"broken"|"blocked"|"unknown";error?:string}[]}; performance?: {responseTimeMs:number;htmlSizeBytes:number;declaredSizeBytes:number|null}; keywordAnalysis?: {wordCount:number;topKeywords:{keyword:string;count:number}[];note:string}; duplicateMetadata?: {scannedPages:number;duplicateTitles:{value:string;urls:string[]}[];duplicateDescriptions:{value:string;urls:string[]}[]}; url: string; checkedAt: string; httpStatus: number; title: string; seoScore: number;
  summary: { cms: string[]; frameworks: string[]; plugins: string[]; theme: string; ads: string[]; tracking: string[]; hosting: string[] };
  sections: Section[];
  pages: {url:string;source:string;status:number;title:string;description:string;canonical?:string;robots?:string;h1:string[];headings:number;wordCount?:number;images:number;links:number;error?:string}[];
  robots: { available: boolean; preview: string }; sitemap: { available: boolean; preview: string }; disclaimer: string;
};
const statusLabel: Record<Finding["status"], string> = { detected: "Detected", possible: "Possible", "not-detected": "Not detected", good: "Valid / Good", warning: "Review" };
const statusStyle: Record<Finding["status"], string> = {
  detected: "bg-emerald-100 text-emerald-800", good: "bg-emerald-100 text-emerald-800",
  possible: "bg-amber-100 text-amber-800", warning: "bg-amber-100 text-amber-800",
  "not-detected": "bg-slate-100 text-slate-600"
};
function Badge({status}:{status:Finding["status"]}) { return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-bold "+statusStyle[status]}>{statusLabel[status]}</span>; }
const brandSlugs: Record<string, string> = {
  wordpress: "wordpress", shopify: "shopify", wix: "wix", squarespace: "squarespace",
  webflow: "webflow", drupal: "drupal", joomla: "joomla", ghost: "ghost",
  magento: "magento", woocommerce: "woocommerce", bigcommerce: "bigcommerce",
  prestashop: "prestashop", contentful: "contentful", strapi: "strapi",
  react: "react", "next.js": "nextdotjs", nextjs: "nextdotjs", vue: "vuedotjs",
  "vue.js": "vuedotjs", angular: "angular", svelte: "svelte", astro: "astro",
  nuxt: "nuxt", nuxtjs: "nuxt", gatsby: "gatsby", laravel: "laravel",
  php: "php", "node.js": "nodedotjs", nodejs: "nodedotjs", express: "express",
  vercel: "vercel", cloudflare: "cloudflare", aws: "amazonaws",
  "amazon web services": "amazonaws", "google cloud": "googlecloud",
  "google cloud platform": "googlecloud", azure: "microsoftazure",
  netlify: "netlify", render: "render", digitalocean: "digitalocean",
  firebase: "firebase", supabase: "supabase", heroku: "heroku",
  hostinger: "hostinger", cpanel: "cpanel", apache: "apache",
  nginx: "nginx", litespeed: "litespeed", "lite speed": "litespeed",
  flyio: "flydotio", "fly.io": "flydotio", railway: "railway",
  bunny: "bunnydotnet", "bunny.net": "bunnydotnet", fastly: "fastly",
  akamai: "akamai", oracle: "oracle", "oracle cloud": "oracle",
  "microsoft azure": "microsoftazure", "google sites": "googlesites"
};
function findBrandSlug(name: string) {
  const value = name.toLowerCase().replace(/\s+/g, " ").trim();
  const keys = Object.keys(brandSlugs).sort((a,b)=>b.length-a.length);
  const match = keys.find(key => value === key || value.includes(key));
  return match ? brandSlugs[match] : null;
}
function BrandLogo({name,size=22}:{name:string;size?:number}) {
  const slug=findBrandSlug(name);
  if(!slug) return null;
  return <img src={`https://cdn.simpleicons.org/${slug}`} alt={`${name} logo`} width={size} height={size} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="inline-block shrink-0 object-contain" onError={e=>{e.currentTarget.style.visibility="hidden"}}/>;
}
function BrandList({value}:{value:string}) {
  const names=value.split(/[,;|]/).map(name=>name.trim()).filter(Boolean);
  if(!names.length || /^(not identified|not detected)$/i.test(value.trim())) return <p className="max-w-full break-words text-sm font-semibold text-slate-500">{value}</p>;
  return <div className="flex w-full flex-col items-center gap-3 text-sm font-extrabold">{names.map((name,index)=><span key={name+index} className="flex min-w-0 flex-col items-center justify-center gap-1.5 text-center"><BrandLogo name={name} size={30}/><span className="min-w-0 break-words">{name}</span></span>)}</div>;
}


export default function WebsiteTechAnalyzer() {
  const [url,setUrl]=useState(""); const [report,setReport]=useState<Report|null>(null);
  const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [copied,setCopied]=useState(false);
  async function analyze(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setReport(null);
    try {
      const controller=new AbortController(); const timeout=setTimeout(()=>controller.abort(),90000);
      const response=await fetch("/api/website-analysis",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:url.trim()}),signal:controller.signal});
      clearTimeout(timeout); const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Website analysis failed. Please try again.");
      setReport(data as Report);
    } catch(cause) {
      setError(cause instanceof Error && cause.name==="AbortError" ? "The scan took too long and was stopped. Try again, or scan a lighter public page." : cause instanceof Error ? cause.message : "Unable to analyse this website right now.");
    } finally {setBusy(false);}
  }
  function saveFile(content:string,type:string,name:string) {
    const blob=new Blob([content],{type}); const href=URL.createObjectURL(blob); const a=document.createElement("a");
    a.href=href; a.download=name; a.click(); URL.revokeObjectURL(href);
  }
  async function copyReport(){if(!report)return;try{await navigator.clipboard.writeText(JSON.stringify(report,null,2));setCopied(true);setTimeout(()=>setCopied(false),1800)}catch{setError("Clipboard access was blocked. Use Download JSON instead.")}}
  function downloadJson(){if(report)saveFile(JSON.stringify(report,null,2),"application/json","toolnest-website-report.json")}
  function downloadCsv(){
    if(!report)return;
    const rows=[["type","section","name","status","detail","evidence","url"],...report.sections.flatMap(s=>s.items.map(i=>["finding",s.title,i.name,i.status,i.detail,i.evidence||"",""])),...(report.pages||[]).map(p=>["page",p.source,p.title||"Untitled",String(p.status||"unavailable"),p.description||"",p.h1.join(" | "),p.url])];
    saveFile("\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n"),"text/csv;charset=utf-8","toolnest-website-report.csv");
  }
  const sections=report?.sections||[];
  const icons=[Monitor,BarChart3,ShieldCheck,Megaphone,Server,Globe2,Code2];
  const metrics=report?[{label:"CMS",value:report.summary.cms.join(", ")||"Not identified",Icon:Globe2},{label:"Framework",value:report.summary.frameworks.join(", ")||"Not identified",Icon:Code2},{label:"Hosting",value:report.summary.hosting.join(", ")||"Not identified",Icon:Server},{label:"SSL / TLS",value:sections.flatMap(s=>s.items).find(i=>/ssl|tls|https/i.test(i.name))?.status==="good"?"Secure":"See security report",Icon:LockKeyhole}]:[];
  return <div className="mx-auto w-full max-w-none space-y-8 text-slate-900 dark:text-slate-100">
    <form onSubmit={analyze} className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-sky-500 via-blue-700 to-violet-600 px-5 py-8 text-white shadow-lg sm:px-10 sm:py-10">
      <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[38px] border-white/10"/><div className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl"/>
      <div className="relative grid items-center gap-8 lg:grid-cols-[0.8fr_1.7fr]">
        <div className="hidden items-center justify-center lg:flex"><div className="relative flex h-56 w-64 items-center justify-center rounded-[32px] border border-white/25 bg-white/10 shadow-2xl backdrop-blur"><div className="absolute -left-4 top-3 rounded-2xl bg-white p-3 text-blue-700 shadow-lg"><Globe2 size={34}/></div><div className="rounded-2xl bg-slate-950/80 p-7 text-cyan-300 shadow-inner"><Monitor size={104} strokeWidth={1.25}/></div><div className="absolute -bottom-3 right-2 rounded-xl bg-emerald-400 p-3 text-white shadow-lg"><ShieldCheck size={30}/></div><div className="absolute -right-5 top-12 rounded-xl bg-violet-500 p-3 text-white shadow-lg"><Code2 size={28}/></div></div></div>
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold backdrop-blur"><Zap size={14}/> Free SEO & Technology Tool</span>
          <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">Website Technology Analyzer</h1>
          <p className="mt-2 max-w-3xl text-sm font-medium leading-6 text-blue-50 sm:text-base">Discover what technologies a website uses — CMS, framework, plugins, SEO setup, ads, tracking and more. Get a detailed report in seconds!</p>
          <div className="mt-5 flex flex-col gap-2 rounded-2xl bg-white p-1.5 shadow-xl sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3"><Link2 className="shrink-0 text-slate-500"/><input aria-label="Website address" required type="text" inputMode="url" autoCapitalize="none" spellCheck={false} value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com" className="min-h-12 w-full min-w-0 bg-transparent text-base font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"/>{url&&<button type="button" onClick={()=>setUrl("")} aria-label="Clear URL" className="text-slate-400 hover:text-slate-700"><X size={18}/></button>}</div>
            <button disabled={busy} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 text-sm font-extrabold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"><Search size={18}/>{busy?"Analyzing website…":"Analyze Website"}</button>
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-blue-50"><Info size={15} className="mt-0.5 shrink-0"/>Tip: Enter example.com, www.example.com or https://example.com. HTTPS is added automatically. Private and local network addresses are blocked.</p>
          {busy&&<div role="status" className="mt-4 rounded-xl bg-white/15 p-3 text-sm font-semibold backdrop-blur">Scanning public page signals. This can take up to 90 seconds…</div>}
          {error&&<p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
        </div>
      </div>
    </form>

    {!report&&!busy&&<div className="grid gap-4 sm:grid-cols-3">
      {[{n:"01",title:"Enter a website",desc:"Paste a public domain or full URL.",Icon:Link2},{n:"02",title:"Run the analysis",desc:"We inspect publicly available website signals.",Icon:Search},{n:"03",title:"Explore your report",desc:"Review technologies, SEO, ads and security.",Icon:BarChart3}].map(x=><div key={x.n} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200"><x.Icon size={21}/></span><div><p className="text-xs font-bold text-blue-600">{x.n}</p><h3 className="font-bold">{x.title}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{x.desc}</p></div></div>)}
    </div>}

    {report&&<>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2.1fr)_minmax(300px,0.9fr)]">
        <section className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm dark:border-emerald-900 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-4 dark:from-emerald-950/50 dark:to-teal-950/30"><div className="flex items-center gap-3"><span className="rounded-full bg-emerald-600 p-2 text-white"><CheckCircle2 size={23}/></span><div><h2 className="text-lg font-extrabold">Analysis Complete!</h2><p className="text-sm text-slate-600 dark:text-slate-300">Here are the results for <span className="font-semibold break-all">{report.url}</span></p></div></div><span className="rounded-full bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100"><Clock3 className="mr-1 inline" size={14}/>HTTP {report.httpStatus}</span></div>
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col items-center justify-center border-b border-slate-200 pb-4 text-center sm:border-b-0 sm:border-r sm:pb-0 dark:border-slate-700">{report.scanMode==="limited"?<div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-dashed border-amber-300 text-center"><span className="text-sm font-extrabold">N/A</span><span className="text-xs text-slate-500">Not verified</span><p className="mt-2 font-bold">SEO Score</p><Badge status="warning"/></div>:<><div className="relative flex h-28 w-28 items-center justify-center rounded-full" style={{background:"conic-gradient(#10b981 "+Math.max(0,Math.min(100,report.seoScore))+"%, #d1fae5 0)"}}><div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-white dark:bg-slate-900"><span className="text-3xl font-black tabular-nums">{report.seoScore}</span><span className="text-xs text-slate-500">/100</span></div></div><p className="mt-2 font-bold">SEO Score</p><Badge status={report.seoScore>=80?"good":report.seoScore>=50?"possible":"warning"}/></>}</div>
            {metrics.map(({label,value,Icon})=><div key={label} className="flex flex-col items-center justify-center border-b border-slate-200 pb-4 text-center last:border-0 sm:border-b-0 sm:border-r sm:pb-0 dark:border-slate-700"><span className="text-sm font-bold text-slate-500">{label}</span><div className="my-3 min-h-8 w-full"><BrandList value={value}/></div><span className="mt-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">{value==="Not identified"?"Not identified":"Reported"}</span></div>)}
          </div>
        </section>
        <aside className="rounded-2xl border border-violet-100 bg-white shadow-sm dark:border-violet-900 dark:bg-slate-900"><div className="flex items-center gap-2 rounded-t-2xl bg-violet-50 px-5 py-4 font-extrabold dark:bg-violet-950/40"><Info className="text-violet-600"/>Quick Overview</div><div className="divide-y divide-slate-100 px-5 dark:divide-slate-800"><div className="flex gap-3 py-3 text-sm"><Link2 size={17} className="shrink-0 text-slate-500"/><span className="w-28 shrink-0 font-semibold">Website URL</span><a href={report.url} target="_blank" rel="noopener noreferrer" className="min-w-0 break-all font-semibold text-blue-600 underline">{report.url}</a></div><div className="flex gap-3 py-3 text-sm"><Clock3 size={17} className="shrink-0 text-slate-500"/><span className="w-28 shrink-0 font-semibold">Last Scanned</span><span className="min-w-0">{new Date(report.checkedAt).toLocaleString()}</span></div><div className="flex gap-3 py-3 text-sm"><Gauge size={17} className="shrink-0 text-slate-500"/><span className="w-28 shrink-0 font-semibold">HTTP Status</span><span>{report.httpStatus}</span></div><div className="flex gap-3 py-3 text-sm"><Server size={17} className="shrink-0 text-slate-500"/><span className="w-28 shrink-0 font-semibold">Hosting / CDN</span><span className="min-w-0 break-words">{report.summary.hosting.join(", ")||"Not identified"}</span></div></div></aside>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {title:"Technologies Detected",Icon:Monitor,tone:"blue",items:sections.flatMap(s=>s.items).filter(i=>/cms|framework|wordpress|php|plugin|theme|javascript|react|next/i.test(i.name)).slice(0,4)},
          {title:"SEO & Analytics",Icon:BarChart3,tone:"violet",items:sections.flatMap(s=>s.items).filter(i=>/seo|google|analytics|tag manager|pixel|sitemap|robots|meta/i.test(i.name)).slice(0,4)},
          {title:"Security Status",Icon:ShieldCheck,tone:"green",items:sections.flatMap(s=>s.items).filter(i=>/ssl|tls|security|https|header|redirect/i.test(i.name)).slice(0,4)},
          {title:"Advertising Signals",Icon:Megaphone,tone:"amber",items:sections.flatMap(s=>s.items).filter(i=>/ad|adsense|adsterra|monetag|advert/i.test(i.name)).slice(0,4)}
        ].map(card=><div key={card.title} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"><div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 font-extrabold dark:border-slate-700 dark:bg-slate-800"><card.Icon size={20} className="text-blue-600"/>{card.title}</div><div className="space-y-3 p-4">{card.items.length?card.items.map(item=><div key={item.name} className="flex items-start justify-between gap-2 text-sm"><span className="flex min-w-0 items-start gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600"/><span className="flex min-w-0 items-center gap-2 break-words"><BrandLogo name={item.name} size={19}/>{item.name}</span></span><Badge status={item.status}/></div>):<p className="text-sm text-slate-500">No matching public signals were identified.</p>}</div></div>)}
      </div>
      {report.scanMode==="limited"&&<div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"><h2 className="font-extrabold">Limited scan — access restricted</h2><p className="mt-2 text-sm leading-6">This website blocked the analyzer's server request. ToolNest will not bypass CAPTCHA or bot protection. Unavailable SEO metrics are left blank rather than guessed.</p></div>}
      {report.linkAnalysis&&<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"><h2 className="text-lg font-extrabold">Internal & External Link Analysis</h2><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{label:"Total links",value:report.linkAnalysis.total},{label:"Internal",value:report.linkAnalysis.internal},{label:"External",value:report.linkAnalysis.external},{label:"Nofollow / sponsored",value:report.linkAnalysis.nofollow}].map(x=><div key={x.label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><p className="text-xs text-slate-500">{x.label}</p><p className="mt-1 text-2xl font-black tabular-nums">{x.value}</p></div>)}</div><div className="mt-4 max-h-72 overflow-auto divide-y divide-slate-100 dark:divide-slate-800">{report.linkAnalysis.links.map((l,i)=><div key={l.url+i} className="py-2 text-sm"><span className="mr-2 rounded bg-slate-100 px-2 py-1 text-xs">{l.type}</span><span className="break-all font-semibold">{l.url}</span><p className="mt-1 text-xs text-slate-500">Anchor: {l.anchor} · rel: {l.rel||"follow (not specified)"}</p></div>)}</div></section>}
      {report.duplicateMetadata&&<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"><h2 className="text-lg font-extrabold">Duplicate SEO Metadata</h2><p className="mt-1 text-xs text-slate-500">Compared only among {report.duplicateMetadata.scannedPages} successfully scanned pages.</p><div className="mt-4 grid gap-4 md:grid-cols-2">{[{title:"Duplicate page titles",items:report.duplicateMetadata.duplicateTitles},{title:"Duplicate meta descriptions",items:report.duplicateMetadata.duplicateDescriptions}].map(group=><div key={group.title}><h3 className="font-bold">{group.title} · {group.items.length}</h3>{group.items.length?<div className="mt-2 space-y-3">{group.items.map((item,i)=><div key={i} className="rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-950/30"><p className="font-semibold">{item.value}</p><ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">{item.urls.map(url=><li key={url} className="break-all">{url}</li>)}</ul></div>)}</div>:<p className="mt-2 text-sm text-emerald-700 dark:text-emerald-300">No duplicates detected in the scanned pages.</p>}</div>)}</div></section>}
      {report.keywordAnalysis&&<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"><h2 className="text-lg font-extrabold">On-page Keyword & Content Terms</h2><p className="mt-1 text-xs text-slate-500">{report.keywordAnalysis.note}</p><p className="mt-3 text-sm font-bold">Visible page words: <span className="tabular-nums">{report.keywordAnalysis.wordCount.toLocaleString()}</span></p><div className="mt-3 flex flex-wrap gap-2">{report.keywordAnalysis.topKeywords.map(k=><span key={k.keyword} className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">{k.keyword} · {k.count}</span>)}</div></section>}
      <div className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/20"><h3 className="flex items-center gap-2 text-lg font-extrabold"><Download className="text-emerald-700"/>Export Report</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Download the complete analysis report in your preferred format.</p><div className="mt-4 flex flex-wrap gap-2"><button onClick={downloadCsv} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white"><Download size={16}/>Download CSV</button><button onClick={downloadJson} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"><Download size={16}/>Download JSON</button><button onClick={()=>void copyReport()} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800"><Copy size={16}/>{copied?"Copied":"Copy JSON"}</button></div></div><div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-5 dark:border-violet-900 dark:bg-violet-950/20"><h3 className="flex items-center gap-2 text-lg font-extrabold"><Lightbulb className="text-violet-700"/>What This Means</h3><p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">This report shows the technologies, SEO setup, advertising and security signals publicly visible on this website. Use it for competitor research, SEO review and technical insights. Detection is based on public evidence, not private server access.</p><button type="button" onClick={()=>{setReport(null);setUrl("")}} className="mt-4 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-bold text-white">Scan Another Website →</button></div></div>
      <section className="space-y-4"><div><h2 className="text-xl font-extrabold">Full Technology & SEO Details</h2><p className="mt-1 text-sm text-slate-500">Expand any category to see every finding, explanation and evidence.</p></div>{sections.map((section,index)=>{const Icon=icons[index%icons.length];return <details key={section.title} open={index===0} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"><summary className="flex cursor-pointer list-none items-center justify-between gap-3"><span className="flex items-center gap-3 font-extrabold"><span className="rounded-xl bg-blue-50 p-2 text-blue-700 dark:bg-blue-950"><Icon size={20}/></span>{section.title}<span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800">{section.items.length}</span></span><ChevronDown className="transition-transform group-open:rotate-180"/></summary><div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">{section.items.map(item=><div key={item.name} className="py-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 font-bold"><BrandLogo name={item.name} size={22}/>{item.name}</p><Badge status={item.status}/></div><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.detail}</p>{item.evidence&&<p className="mt-2 break-all rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-500 dark:bg-slate-800">{item.evidence}</p>}</div>)}</div></details>})}</section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"><h2 className="text-lg font-extrabold">Discovered Website Pages <span className="ml-2 rounded-full bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">{report.pages?.length||0}</span></h2><p className="mt-1 text-sm text-slate-500">Up to 31 same-domain URLs found through public links and sitemap files.</p><div className="mt-4 max-h-96 divide-y divide-slate-100 overflow-auto dark:divide-slate-800">{(report.pages||[]).map(p=><details key={p.url} className="py-3"><summary className="flex cursor-pointer flex-wrap justify-between gap-2 text-sm"><span className="min-w-0 flex-1"><b className="block">{p.title||"Untitled page"}</b><span className="break-all text-xs text-blue-600">{p.url}</span></span><span className="text-xs text-slate-500">{p.source} · {p.status||"Unavailable"}</span></summary><p className="mt-2 text-sm text-slate-600">{p.description||"No meta description found"} · Canonical: {p.canonical||"Not found"} · Robots: {p.robots||"Unknown"} · {p.headings} headings · {p.wordCount??"—"} words · {p.images} images · {p.links} links</p></details>)}</div></section>
      <section className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"><h3 className="font-extrabold">robots.txt</h3><p className="mt-1 text-xs text-slate-500">{report.robots.available?"Available":"Not found / unavailable"}</p><pre className="mt-3 max-h-36 overflow-auto whitespace-pre-wrap break-all text-xs">{report.robots.preview}</pre></div><div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"><h3 className="font-extrabold">sitemap.xml</h3><p className="mt-1 text-xs text-slate-500">{report.sitemap.available?"Available":"Not found / unavailable"}</p><pre className="mt-3 max-h-36 overflow-auto whitespace-pre-wrap break-all text-xs">{report.sitemap.preview}</pre></div></section>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"><p className="flex items-center gap-2 font-extrabold"><AlertTriangle size={18}/>Important limitations</p><p className="mt-2">{report.disclaimer}</p><p className="mt-2">Detecting an ad script does not confirm that ads are approved, visible or earning revenue. Plugins not exposed in public HTML may still be installed. This tool does not perform penetration tests or vulnerability scans.</p></div>
    </>}
  </div>;
}
