"use client";

import { useState, type FormEvent } from "react";
import { Search, Globe2, ShieldCheck, Gauge, Code2, Megaphone, Server, Copy, Download, ExternalLink, ChevronDown, AlertTriangle, CheckCircle2, CircleHelp } from "lucide-react";

type Finding = { name: string; status: "detected" | "possible" | "not-detected" | "good" | "warning"; detail: string; evidence?: string };
type Section = { title: string; items: Finding[] };
type Report = {
  scanMode?: "full" | "limited";
  url: string; checkedAt: string; httpStatus: number; title: string; seoScore: number;
  summary: { cms: string[]; frameworks: string[]; plugins: string[]; theme: string; ads: string[]; tracking: string[]; hosting: string[] };
  sections: Section[];
  pages: {url:string;source:string;status:number;title:string;description:string;h1:string[];headings:number;images:number;links:number;error?:string}[];
  robots: { available: boolean; preview: string };
  sitemap: { available: boolean; preview: string };
  disclaimer: string;
};
const icons = [Globe2, Code2, Search, Megaphone, Server, ShieldCheck, Gauge];
const statusLabel: Record<Finding["status"], string> = { detected: "Detected", possible: "Possible", "not-detected": "Not detected", good: "Found / Good", warning: "Needs review" };
const statusStyle: Record<Finding["status"], string> = {
  detected: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
  good: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
  possible: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
  "not-detected": "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
};
function badge(status: Finding["status"]) { return <span className={"inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold "+statusStyle[status]}>{statusLabel[status]}</span>; }

export default function WebsiteTechAnalyzer() {
  const [url, setUrl] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setReport(null);
    try {
      const response = await fetch("/api/website-analysis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: url.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Website analysis failed. Please try another URL.");
      setReport(data as Report);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to analyse this website right now.");
    } finally { setBusy(false); }
  }

  async function copyReport() {
    if (!report) return;
    try { await navigator.clipboard.writeText(JSON.stringify(report, null, 2)); setCopied(true); window.setTimeout(()=>setCopied(false),1800); }
    catch { setError("Clipboard access was blocked by your browser. Use Download JSON instead."); }
  }

  function downloadReport() {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = href; a.download = "toolnest-website-report.json"; a.click(); URL.revokeObjectURL(href);
  }

  function downloadCsv() {
    if (!report) return;
    const rows = [
      ["type","section","name","status","detail","evidence","url"],
      ...report.sections.flatMap(section => section.items.map(item => ["finding",section.title,item.name,item.status,item.detail,item.evidence || "",""])),
      ...(report.pages || []).map(page => ["page",page.source,page.title || "Untitled",page.status ? String(page.status) : "unavailable",page.description || "",page.h1.join(" | "),page.url])
    ];
    const csv = rows.map(row => row.map(value => '"' + String(value ?? "").replace(/"/g,'""') + '"').join(",")).join("\\r\\n");
    const blob = new Blob(["\\uFEFF",csv], { type: "text/csv;charset=utf-8" });
    const href = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = href; a.download = "toolnest-website-report.csv"; a.click(); URL.revokeObjectURL(href);
  }

  const summaryCards = report ? [
    { label: "CMS / Platform", value: report.summary.cms.join(", ") || "Not identified", Icon: Globe2 },
    { label: "Frameworks", value: report.summary.frameworks.join(", ") || "Not identified", Icon: Code2 },
    { label: "SEO quick score", value: report.seoScore + "/100", Icon: Search },
    { label: "Ad networks", value: report.summary.ads.join(", ") || "No signals found", Icon: Megaphone },
    { label: "Hosting / CDN", value: report.summary.hosting.join(", ") || "Not identified", Icon: Server },
    { label: "WordPress plugins", value: report.summary.plugins.length ? report.summary.plugins.length + " public fingerprints" : "Not exposed", Icon: ShieldCheck }
  ] : [];

  return <div className="mx-auto w-full max-w-6xl space-y-7 text-slate-800 dark:text-slate-100">
    <form onSubmit={analyze} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="border-b border-slate-200 bg-gradient-to-r from-emerald-50 to-white px-5 py-6 dark:border-slate-700 dark:from-emerald-950/30 dark:to-slate-900">
        <div className="flex items-start gap-3"><span className="rounded-xl bg-emerald-600 p-3 text-white"><Globe2 size={22}/></span><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Website intelligence</p><h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">Analyze any public website</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Discover the technologies, SEO signals, advertising tags, tracking tools, hosting and security details visible to the public.</p></div></div>
      </div>
      <div className="space-y-4 px-5 py-6 sm:px-7">
      <div><h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Step 1 · Enter website address</h3><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Use a domain like <b>example.com</b> or paste a full URL. No account or login is required.</p></div>
      <label className="sr-only" htmlFor="website-tech-url">Website address</label>
      <div className="flex flex-col gap-2 sm:flex-row"><input id="website-tech-url" required type="text" inputMode="url" autoCapitalize="none" spellCheck={false} className="field min-h-12 min-w-0 flex-1 rounded-xl text-base" placeholder="example.com" value={url} onChange={e=>setUrl(e.target.value)}/><button className="btn min-h-12 inline-flex items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold sm:min-w-44" disabled={busy}><Search size={17}/>{busy?"Analyzing…":"Analyze website"}</button></div>
      <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">Tip: You can enter <b>example.com</b>, <b>www.example.com</b> or <b>https://example.com</b>. We add HTTPS automatically when needed. Private and local network addresses are blocked.</p>
      {busy&&<div className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800" role="status">Fetching public page signals and checking SEO, technology, ads and security headers…</div>}
      {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      </div>
    </form>

    {report&&<>
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className={"text-xs font-bold uppercase tracking-wider "+(report.scanMode==="limited"?"text-amber-600":"text-emerald-700")}>{report.scanMode==="limited"?"Limited website report · HTTP access blocked":"Full website report"}</p><h2 className="mt-1 break-all text-xl font-black">{report.title || report.url}</h2><a href={report.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex max-w-full items-center gap-1 break-all text-sm text-emerald-700 underline">{report.url}<ExternalLink size={13}/></a><p className="mt-2 text-xs text-slate-500">Checked {new Date(report.checkedAt).toLocaleString()} · HTTP {report.httpStatus}</p></div><div className="flex gap-2"><button type="button" onClick={()=>void copyReport()} className="btn-secondary inline-flex items-center gap-1.5 text-xs"><Copy size={14}/>{copied?"Copied":"Copy JSON"}</button><button type="button" onClick={downloadReport} className="btn-secondary inline-flex items-center gap-1.5 text-xs"><Download size={14}/>JSON</button><button type="button" onClick={downloadCsv} className="btn-secondary inline-flex items-center gap-1.5 text-xs"><Download size={14}/>CSV</button></div></div>
        <div><h3 className="mb-3 text-sm font-bold text-slate-500">AT A GLANCE</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{summaryCards.map(({label,value,Icon})=><div key={label} className="min-w-0 rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><Icon size={15}/>{label}</div><p className="mt-2 break-words text-base font-bold leading-6">{value}</p></div>)}</div></div>
        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/60"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-bold">On-page SEO quick score</p><p className="mt-1 text-xs text-slate-500">Based only on the checks below — not a Google ranking score.</p></div><p className="text-3xl font-black tabular-nums">{report.seoScore}<span className="text-sm text-slate-500">/100</span></p></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><div className="h-full rounded-full bg-emerald-600" style={{width:report.seoScore+"%"}}/></div></div>
      </section>

      <section className="space-y-4">
        <div><h2 className="text-xl font-extrabold tracking-tight">Detailed analysis</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Choose a category below to expand it. Each item explains what was found and where the evidence came from.</p></div>
        {report.sections.map((section,index)=>{const Icon=icons[index]||CircleHelp;return <details key={section.title} open={index===0||index===2} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6"><summary className="flex cursor-pointer list-none items-center justify-between gap-3"><span className="flex min-w-0 items-center gap-3"><span className="rounded-xl bg-emerald-50 p-2 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"><Icon size={19}/></span><span className="font-bold">{section.title}</span></span><ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180"/></summary><div className="mt-4 divide-y divide-slate-200 dark:divide-slate-700">{section.items.map(item=><div key={item.name} className="py-3 first:pt-0 last:pb-0"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold leading-6">{item.name}</p>{badge(item.status)}</div><p className="mt-2 break-words text-sm leading-6 text-slate-600 dark:text-slate-300">{item.detail}</p>{item.evidence&&<p className="mt-2 break-all rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-500 dark:bg-slate-900">{item.evidence}</p>}</div>)}</div></details>})}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-bold">Discovered website pages</h2><p className="mt-1 text-xs text-slate-500">Up to 31 same-domain URLs found in page links and nested sitemap files. This is a limited URL inventory, not a full crawl of every page.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold dark:bg-slate-800">{report.pages?.length || 0} URLs</span></div>
        <div className="max-h-[34rem] divide-y divide-slate-200 overflow-auto dark:divide-slate-700">{(report.pages || []).map(page=><details key={page.url} className="py-3"><summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-sm"><span className="min-w-0 flex-1"><span className="block font-semibold">{page.title || page.url}</span><span className="mt-1 block break-all text-xs text-emerald-700 dark:text-emerald-300">{page.url}</span></span><span className="shrink-0 text-xs text-slate-500">{page.source} · {page.status ? "HTTP "+page.status : "Unavailable"}</span></summary><div className="mt-3 grid gap-2 text-xs sm:grid-cols-2"><p><b>Meta description:</b> {page.description || "Not found"}</p><p><b>Headings:</b> {page.headings} · <b>Images:</b> {page.images} · <b>Links:</b> {page.links}</p><p className="sm:col-span-2"><b>H1:</b> {page.h1.join(" | ") || "Not found"}</p>{page.error&&<p className="text-amber-700 sm:col-span-2">{page.error}</p>}</div></details>)}</div>
      </section>

      <section className="panel space-y-3">
        <div><h2 className="text-lg font-extrabold">Crawler files</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Public robots.txt and sitemap.xml files discovered for this website.</p></div>
        <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><p className="font-semibold">robots.txt</p><p className="mt-1 text-xs text-slate-500">{report.robots.available?"Available":"Not found / unavailable"}</p>{report.robots.preview&&<pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap break-all text-xs">{report.robots.preview}</pre>}</div><div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><p className="font-semibold">sitemap.xml</p><p className="mt-1 text-xs text-slate-500">{report.sitemap.available?"XML sitemap detected":"Not confirmed at /sitemap.xml"}</p>{report.sitemap.preview&&<pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap break-all text-xs">{report.sitemap.preview}</pre>}</div></div>
      </section>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"><div className="flex items-center gap-2 font-bold"><AlertTriangle size={17}/>Read this before relying on the report</div><p className="mt-2 leading-6">{report.disclaimer}</p><p className="mt-2 leading-6">For example, detecting an AdSense script does not confirm that ads are approved, visible or earning money. A plugin that does not appear in public HTML may still be installed. This tool does not perform penetration tests or vulnerability scans.</p></div>
    </>}
  </div>;
}
