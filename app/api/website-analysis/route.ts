import { NextRequest, NextResponse } from "next/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Finding = { name: string; status: "detected" | "possible" | "not-detected" | "good" | "warning"; detail: string; evidence?: string };
type Section = { title: string; items: Finding[] };
const cache = new Map<string, { at: number; data: unknown }>();
const MAX_HTML = 1_500_000;
const TIMEOUT_MS = 12_000;

function privateIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const p = ip.split(".").map(Number);
    return p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] >= 224 ||
      (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
      (p[0] === 198 && (p[1] === 18 || p[1] === 19));
  }
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase().split("%")[0];
    if (v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") ||
        /^fe[89ab]/.test(v) || v.startsWith("ff")) return true;
    const mapped = v.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return privateIp(mapped[1]);
    return false;
  }
  return true;
}

async function validatePublicUrl(input: string): Promise<URL> {
  let url: URL;
  const value = input.trim();
  const normalized = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;
  try { url = new URL(normalized); } catch { throw new Error("Enter a valid website address, for example example.com or https://example.com"); }
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only HTTP and HTTPS website URLs are supported.");
  if (url.username || url.password) throw new Error("URLs containing usernames or passwords are not allowed.");
  if (url.port && !["80", "443"].includes(url.port)) throw new Error("Only standard HTTP/HTTPS ports are supported.");
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("Private or local network addresses cannot be scanned.");
  if (isIP(host)) {
    if (privateIp(host)) throw new Error("Private network addresses cannot be scanned.");
  } else {
    const records = await lookup(host, { all: true, verbatim: true });
    if (!records.length || records.some(record => privateIp(record.address))) throw new Error("This domain does not resolve exclusively to public IP addresses.");
  }
  url.hash = "";
  return url;
}

async function safeFetch(input: string, maxBytes = MAX_HTML, allowText = false, timeoutMs = TIMEOUT_MS): Promise<{ url: URL; response: Response; text: string; elapsedMs: number }> {
  const startedAt = Date.now();
  let current = await validatePublicUrl(input);
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", accept: "text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7", "accept-language": "en-US,en;q=0.9" },
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location) throw new Error("Website redirected without a valid destination.");
      if (redirects === 3) throw new Error("Too many redirects. Try the final website URL.");
      current = await validatePublicUrl(new URL(location, current).toString());
      continue;
    }
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) { await response.body?.cancel(); throw new Error("Website returned HTTP " + response.status + ". It may block automated requests."); }
    const acceptedType = allowText ? /(text\/(html|plain|xml)|application\/(xhtml\+xml|xml))/i : /(text\/html|application\/xhtml\+xml)/i;
    if (!acceptedType.test(contentType)) { await response.body?.cancel(); throw new Error(allowText ? "This URL did not return readable text or XML." : "This URL did not return an HTML webpage. Enter a public website page URL."); }
    const declared = Number(response.headers.get("content-length") || 0);
    if (declared > maxBytes) { await response.body?.cancel(); throw new Error("The webpage is too large to inspect safely (limit 1.5 MB)."); }
    const reader = response.body?.getReader();
    if (!reader) throw new Error("The website returned an empty response.");
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw new Error("The webpage is too large to inspect safely (limit 1.5 MB)."); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    return { url: current, response, text: new TextDecoder("utf-8", { fatal: false }).decode(bytes), elapsedMs: Date.now()-startedAt };
  }
  throw new Error("Unable to reach the website.");
}

function decodeEntities(value: string): string {
  return value.replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&nbsp;/gi, " ").trim();
}
function attr(tag: string, name: string): string {
  const match = tag.match(new RegExp("\\b" + name + "\\s*=\\s*([\\x22\\x27])(.*?)\\1", "i"));
  return decodeEntities(match?.[2] ?? "");
}
function cleanText(html: string): string {
  return decodeEntities(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).slice(0, 500);
}
function cleanContentText(html: string): string {
  return decodeEntities(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
}
function unique(items: string[]): string[] { return [...new Set(items.filter(Boolean))]; }

type LinkCheck = { url: string; status: number | null; finalUrl: string; redirects: number; state: "ok" | "redirect" | "broken" | "blocked" | "unknown"; error?: string };
async function checkPublicLink(input: string): Promise<LinkCheck> {
  let current = await validatePublicUrl(input);
  let redirects = 0;
  for (let attempt=0; attempt<=4; attempt++) {
    let response = await fetch(current, {method:"HEAD",redirect:"manual",signal:AbortSignal.timeout(3000),headers:{"user-agent":"ToolNest-Link-Audit/1.0","accept":"*/*"}});
    if ([301,302,303,307,308].includes(response.status)) {
      const location=response.headers.get("location"); await response.body?.cancel();
      if(!location || attempt===4) return {url:input,status:response.status,finalUrl:current.toString(),redirects,state:"unknown",error:"Redirect limit or missing destination"};
      current=await validatePublicUrl(new URL(location,current).toString()); redirects++; continue;
    }
    if(response.status===405 || response.status===501) {
      await response.body?.cancel();
      response=await fetch(current,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(4500),headers:{"user-agent":"ToolNest-Link-Audit/1.0","accept":"*/*","range":"bytes=0-0"}});
      if([301,302,303,307,308].includes(response.status)) {
        const location=response.headers.get("location"); await response.body?.cancel();
        if(!location || attempt===4) return {url:input,status:response.status,finalUrl:current.toString(),redirects,state:"unknown",error:"Redirect limit or missing destination"};
        current=await validatePublicUrl(new URL(location,current).toString()); redirects++; continue;
      }
    }
    const status=response.status; await response.body?.cancel();
    if(status>=200&&status<300) return {url:input,status,finalUrl:current.toString(),redirects,state:redirects?"redirect":"ok"};
    if(status>=400) return {url:input,status,finalUrl:current.toString(),redirects,state:status===401||status===403||status===429?"blocked":"broken",error:"HTTP "+status};
    return {url:input,status,finalUrl:current.toString(),redirects,state:"unknown"};
  }
  return {url:input,status:null,finalUrl:current.toString(),redirects,state:"unknown"};
}
async function auditLinks(urls: string[]): Promise<LinkCheck[]> {
  const results: LinkCheck[]=[]; let next=0;
  const workers=Array.from({length:Math.min(8,urls.length)},async()=>{
    while(next<urls.length){const index=next++;const target=urls[index];
      try{results[index]=await checkPublicLink(target)}catch(error){results[index]={url:target,status:null,finalUrl:target,redirects:0,state:"unknown",error:error instanceof Error?error.message:"Request failed"}}
    }
  });
  await Promise.all(workers); return results;
}

async function analyze(html: string, url: URL, headers: Headers, robotsText: string, sitemapText: string, responseTimeMs: number) {
  const lower = html.toLowerCase();
  const allSources = lower + "\n" + [...headers.entries()].map(([k,v])=>k+":"+v).join("\n");
  const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map(m=>m[0]);
  const styles = [...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).filter(t=>/stylesheet/i.test(t));
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]);
  const links = [...html.matchAll(/<a\b[^>]*>/gi)].map(m=>m[0]);
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]);
  const metaValue = (key: string, field = "name") => attr(meta.find(m=>attr(m,field).toLowerCase()===key.toLowerCase())||"", "content");
  const title = cleanText((html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||"");
  const description = metaValue("description");
  const canonicalTag = [...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).find(t=>attr(t,"rel").toLowerCase().split(/\s+/).includes("canonical"));
  const canonical = attr(canonicalTag||"","href");
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>cleanText(m[1]));
  const lang = attr((html.match(/<html\b[^>]*>/i)||[])[0]||"","lang");
  const viewport = metaValue("viewport");
  const robotsMeta = metaValue("robots");
  const ogTitle = metaValue("og:title","property");
  const ogImage = metaValue("og:image","property");
  const jsonLdBlocks = [...html.matchAll(/<script\b[^>]*type\s*=\s*(['"])application\/ld\+json\1[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>match[2]);
  const jsonLd = jsonLdBlocks.length;
  const schemaTypes = unique(jsonLdBlocks.flatMap(block=>[...block.matchAll(/"@type"\s*:\s*"([^"]+)"/g)].map(match=>match[1])));
  const ogDescription = metaValue("og:description","property");
  const ogUrl = metaValue("og:url","property");
  const ogType = metaValue("og:type","property");
  const twitterCard = metaValue("twitter:card");
  const twitterTitle = metaValue("twitter:title");
  const twitterImage = metaValue("twitter:image");
  const missingAlt = images.filter(img=>!attr(img,"alt")).length;
  const titleLength = title.length, descLength = description.length;
  const wpPlugins = unique([...html.matchAll(/(?:https?:)?\/\/[^"'\s<>]+?\/wp-content\/plugins\/([^\/?'"\s]+)|\/wp-content\/plugins\/([^\/?'"\s]+)/gi)].map(m=>m[1]||m[2]).map(s=>s.replace(/[-_]/g," ")));
  const wpThemes = unique([...html.matchAll(/(?:https?:)?\/\/[^"'\s<>]+?\/wp-content\/themes\/([^\/?'"\s]+)|\/wp-content\/themes\/([^\/?'"\s]+)/gi)].map(m=>m[1]||m[2]));
  const cms: string[] = [];
  if (/wp-content|wp-includes|name=["']generator["'][^>]+wordpress/i.test(html)) cms.push("WordPress");
  if (/cdn\.shopify\.com|shopify\.theme|shopify-section|x-shopify-stage/i.test(allSources)) cms.push("Shopify");
  if (/wixstatic\.com|wix\.com\/website|wix-code/i.test(allSources)) cms.push("Wix");
  if (/static\.squarespace\.com|squarespace-cdn|squarespace\.com/i.test(allSources)) cms.push("Squarespace");
  if (/webflow\.com|website-files\.com|w-mod-/i.test(allSources)) cms.push("Webflow");
  if (/drupalsettings|sites\/default\/files|drupal\.js/i.test(allSources)) cms.push("Drupal");
  if (/joomla|com_content|media\/system\/js/i.test(allSources)) cms.push("Joomla");
  if (/mage\/cookies|static\.magento|mage\/requirejs/i.test(allSources)) cms.push("Magento / Adobe Commerce");
  if (/ghost\.io|ghost\/api|content\/images/i.test(allSources)) cms.push("Ghost");
  if (/bigcommerce\.com|cdn\d+\.bigcommerce/i.test(allSources)) cms.push("BigCommerce");
  if (/prestashop/i.test(allSources)) cms.push("PrestaShop");
  if (/blogger\.com|blogspot\.com/i.test(allSources)) cms.push("Blogger");
  const framework: string[] = [];
  if (/__next_data__|_next\/static|next-router/i.test(allSources)) framework.push("Next.js");
  if (/__nuxt__|_nuxt\//i.test(allSources)) framework.push("Nuxt");
  if (/data-reactroot|react-dom|react\.production/i.test(allSources)) framework.push("React");
  if (/__vue__|vue\.runtime|data-v-[a-f0-9]+/i.test(allSources)) framework.push("Vue.js");
  if (/ng-version|angular\.js|ng-app/i.test(allSources)) framework.push("Angular");
  if (/_astro\/|astro-island/i.test(allSources)) framework.push("Astro");
  if (/svelte-kit|__svelte/i.test(allSources)) framework.push("SvelteKit / Svelte");
  if (/jquery(?:\.min)?\.js|code\.jquery\.com/i.test(allSources)) framework.push("jQuery");
  if (/bootstrap(?:\.min)?\.(?:css|js)|bootstrapcdn/i.test(allSources)) framework.push("Bootstrap");
  if (/tailwindcss|tailwind\.css/i.test(allSources)) framework.push("Tailwind CSS");
  const builders: string[] = [];
  if (/elementor/i.test(allSources)) builders.push("Elementor");
  if (/wpbakery|js_composer/i.test(allSources)) builders.push("WPBakery");
  if (/et_pb_|divi/i.test(allSources)) builders.push("Divi");
  if (/bricks\/|bricks-is-frontend/i.test(allSources)) builders.push("Bricks Builder");
  if (/oxygen-builder|ct_builder/i.test(allSources)) builders.push("Oxygen Builder");
  if (/beaver-builder|fl-builder/i.test(allSources)) builders.push("Beaver Builder");
  const ads: string[] = [];
  const addIf = (pattern: RegExp, name: string, target: string[]) => { if(pattern.test(allSources)) target.push(name); };
  addIf(/pagead2\.googlesyndication|adsbygoogle|googleads\.g\.doubleclick/i,"Google AdSense",ads);
  addIf(/doubleclick\.net|googletagservices\.com|securepubads\.g\.doubleclick/i,"Google Ad Manager / DoubleClick",ads);
  addIf(/adsterra|\.3lift\.com|\.propellerads\.com/i,"Adsterra / PropellerAds network signals",ads);
  addIf(/taboola\.com|trc\.taboola/i,"Taboola",ads);
  addIf(/outbrain\.com|outbrainimg/i,"Outbrain",ads);
  addIf(/media\.net|contextual\.media\.net/i,"Media.net",ads);
  addIf(/ezoic\.net|ezojs\.com/i,"Ezoic",ads);
  addIf(/criteo\.com|criteo\.net/i,"Criteo",ads);
  addIf(/amazon-adsystem\.com/i,"Amazon Publisher Services",ads);
  addIf(/adsrvr\.org|thetradedesk\.com/i,"The Trade Desk",ads);
  addIf(/pubmatic\.com/i,"PubMatic",ads);
  addIf(/openx\.net/i,"OpenX",ads);
  addIf(/raptive\.com|adthrive\.com/i,"Raptive / AdThrive",ads);
  addIf(/mediavine\.com/i,"Mediavine",ads);
  const tracking: string[] = [];
  addIf(/googletagmanager\.com\/gtm\.js|gtm-[a-z0-9]+/i,"Google Tag Manager",tracking);
  addIf(/google-analytics\.com|gtag\(['"]config['"]|googletag\(/i,"Google Analytics / Google tag",tracking);
  addIf(/connect\.facebook\.net|fbq\(['"]init/i,"Meta Pixel",tracking);
  addIf(/analytics\.tiktok\.com|ttq\.load/i,"TikTok Pixel",tracking);
  addIf(/snap\.licdn\.com|_linkedin_partner_id/i,"LinkedIn Insight Tag",tracking);
  addIf(/clarity\.ms|clarity\(/i,"Microsoft Clarity",tracking);
  addIf(/hotjar\.com|hj\(/i,"Hotjar",tracking);
  addIf(/static\.ads-twitter\.com|twq\(/i,"X / Twitter Pixel",tracking);
  addIf(/pintrk\(|ct\.pinterest\.com/i,"Pinterest Tag",tracking);
  const plugins = unique(wpPlugins);
  const theme = wpThemes.length ? wpThemes.join(", ") : "";
  const server = headers.get("server") || "";
  const powered = headers.get("x-powered-by") || "";
  const hosting: string[] = [];
  if (/cloudflare/i.test(server+" "+allSources)||headers.has("cf-ray")) hosting.push("Cloudflare");
  if (/vercel/i.test(allSources)||headers.has("x-vercel-id")) hosting.push("Vercel");
  if (/netlify/i.test(allSources)||headers.has("x-nf-request-id")) hosting.push("Netlify");
  if (/akamai/i.test(allSources)) hosting.push("Akamai");
  if (/fastly/i.test(allSources)) hosting.push("Fastly");
  if (/amazonaws|cloudfront/i.test(allSources)) hosting.push("AWS / CloudFront");
  if (/azurewebsites|azureedge/i.test(allSources)) hosting.push("Microsoft Azure");
  const securityHeaders = [
    ["Strict-Transport-Security","HSTS"],["Content-Security-Policy","Content Security Policy"],["X-Content-Type-Options","MIME sniffing protection"],["X-Frame-Options","Clickjacking protection"],["Referrer-Policy","Referrer policy"],["Permissions-Policy","Permissions policy"]
  ] as const;
  const seoChecks: Finding[] = [
    {name:"Page title",status:title?(titleLength>=30&&titleLength<=60?"good":"warning"):"not-detected",detail:title?titleLength+" characters"+(titleLength<30?" — short":titleLength>60?" — may be truncated":" — common recommended range"):"No title tag found.",evidence:title},
    {name:"Meta description",status:description?(descLength>=120&&descLength<=160?"good":"warning"):"not-detected",detail:description?descLength+" characters"+(descLength<120?" — short":descLength>160?" — may be truncated":" — common recommended range"):"No meta description found.",evidence:description},
    {name:"H1 heading",status:h1.length===1?"good":h1.length===0?"not-detected":"warning",detail:h1.length+" H1 heading(s) found.",evidence:h1.slice(0,3).join(" | ")},
    {name:"Canonical URL",status:canonical?"good":"not-detected",detail:canonical||"No canonical link found."},
    {name:"Mobile viewport",status:viewport?"good":"warning",detail:viewport||"Viewport meta tag not found."},
    {name:"Open Graph",status:ogTitle&&ogImage?"good":ogTitle||ogImage?"warning":"not-detected",detail:ogTitle&&ogImage?"og:title and og:image found.": "Open Graph title/image tags are incomplete or missing."},
    {name:"Structured data (JSON-LD)",status:jsonLd?"good":"not-detected",detail:jsonLd+" JSON-LD block(s) found."},
    {name:"Language attribute",status:lang?"good":"warning",detail:lang||"HTML lang attribute missing."},
    {name:"Image alt text",status:images.length===0?"possible":missingAlt===0?"good":"warning",detail:images.length?missingAlt+" of "+images.length+" image(s) missing alt text.":"No images found."},
    {name:"Robots meta",status:robotsMeta.toLowerCase().includes("noindex")?"warning":robotsMeta?"good":"possible",detail:robotsMeta||"No robots meta tag; crawler defaults apply."},
    {name:"Sitemap",status:/<sitemapindex|<urlset/i.test(sitemapText)?"good":"possible",detail:/<sitemapindex|<urlset/i.test(sitemapText)?"A sitemap XML document was found.":"Sitemap not confirmed at the standard location."},
    {name:"robots.txt",status:robotsText?"good":"possible",detail:robotsText?"robots.txt is available at the standard location.":"robots.txt was not found or could not be read."}
  ];
  const score = Math.round(seoChecks.reduce((sum,item)=>sum+(item.status==="good"?1:item.status==="warning"?0.45:item.status==="possible"?0.35:0),0)/seoChecks.length*100);
  const sections: Section[] = [
    {title:"CMS & Website Platform",items:[{name:"Content management system",status:cms.length?"detected":"possible",detail:cms.length?unique(cms).join(", "):"No common CMS fingerprint detected. Could be custom-built or the CMS may hide its fingerprints."},{name:"Page builder",status:builders.length?"detected":"not-detected",detail:builders.length?unique(builders).join(", "):"No known page builder fingerprint detected."},{name:"WordPress theme",status:theme?"detected":cms.includes("WordPress")?"possible":"not-detected",detail:theme||"Theme could not be identified from public asset URLs."},{name:"WordPress plugins",status:plugins.length?"detected":cms.includes("WordPress")?"possible":"not-detected",detail:plugins.length?plugins.length+" plugin path(s) exposed in public HTML/assets.": "No plugin paths exposed. Private or inactive plugins cannot be seen.",evidence:plugins.join(", ")}]},
    {title:"Frameworks & Frontend Libraries",items:[{name:"Detected technologies",status:framework.length?"detected":"possible",detail:unique(framework).join(", ")||"No common framework/library fingerprint detected."},{name:"Scripts",status:"good",detail:scripts.length+" script tag(s) found."},{name:"Stylesheets",status:"good",detail:styles.length+" stylesheet link(s) found."}]},
    {title:"SEO & Search Readiness",items:seoChecks},
    {title:"Advertising & Monetization Signals",items:[{name:"Ad networks",status:ads.length?"detected":"not-detected",detail:ads.length?unique(ads).join(", "):"No known advertising network script or domain was detected in the fetched HTML."},{name:"Ad / tracking tags",status:tracking.length?"detected":"not-detected",detail:tracking.length?unique(tracking).join(", "):"No common analytics or marketing pixel was detected."},{name:"Important note",status:"possible",detail:"A script fingerprint does not prove ads are approved, active, visible, earning revenue or receiving impressions. Ads may load after JavaScript, consent or user interaction."}]},
    {title:"Hosting, CDN & Server",items:[{name:"Hosting / CDN signals",status:hosting.length?"detected":"possible",detail:unique(hosting).join(", ")||"No common hosting/CDN fingerprint detected."},{name:"Server header",status:server?"detected":"not-detected",detail:server||"Server header hidden."},{name:"X-Powered-By",status:powered?"detected":"not-detected",detail:powered||"Technology header hidden."},{name:"HTTP protocol",status:url.protocol==="https:"?"good":"warning",detail:url.protocol==="https:"?"HTTPS connection used.":"Page was loaded over HTTP, not HTTPS."}]},
    {title:"Security Headers",items:securityHeaders.map(([key,label])=>({name:label,status:headers.has(key.toLowerCase())?"good":"warning",detail:headers.has(key.toLowerCase())?"Header is present.":"Header not observed on this response.",evidence:headers.get(key.toLowerCase())||undefined}))},
    {title:"Page & Content Overview",items:[{name:"Page title",status:title?"detected":"not-detected",detail:title||"No title."},{name:"Headings",status:"good",detail:"H1: "+h1.length+" · Images: "+images.length+" · Links: "+links.length},{name:"HTML language",status:lang?"detected":"not-detected",detail:lang||"Not specified."},{name:"Fetched page size",status:"good",detail:Math.round(new TextEncoder().encode(html).length/1024)+" KB of HTML inspected."}]}
  ];
  const linkRecords = links.map(tag => {
    const href = attr(tag, "href");
    if (!href) return null;
    try {
      const target = new URL(href, url);
      if (target.protocol !== "http:" && target.protocol !== "https:") return null;
      return {
        url: target.toString(),
        type: target.origin === url.origin ? "internal" : "external",
        anchor: cleanText(tag.replace(/^<a\b[^>]*>/i, "").replace(/<\/a>$/i, "")) || "(empty anchor)",
        rel: attr(tag, "rel")
      };
    } catch { return null; }
  }).filter((item): item is {url:string;type:string;anchor:string;rel:string} => !!item);
  const linkAudit = await auditLinks(unique(linkRecords.map(item=>item.url)).slice(0,12));
  const linkAuditSummary = {checked:linkAudit.length,ok:linkAudit.filter(item=>item.state==="ok").length,redirects:linkAudit.filter(item=>item.state==="redirect").length,broken:linkAudit.filter(item=>item.state==="broken").length,blocked:linkAudit.filter(item=>item.state==="blocked").length,unknown:linkAudit.filter(item=>item.state==="unknown").length,results:linkAudit};
  const linkAnalysis = {
    total: linkRecords.length,
    internal: linkRecords.filter(x => x.type === "internal").length,
    external: linkRecords.filter(x => x.type === "external").length,
    nofollow: linkRecords.filter(x => /\b(nofollow|sponsored|ugc)\b/i.test(x.rel)).length,
    emptyAnchors: linkRecords.filter(x => x.anchor === "(empty anchor)").length,
    uniqueInternal: unique(linkRecords.filter(x=>x.type==="internal").map(x=>x.url)).length,
    uniqueExternal: unique(linkRecords.filter(x=>x.type==="external").map(x=>x.url)).length,
    links: linkRecords.slice(0, 100)
  };
  const stopWords = new Set("about after again all also and any are because been before being but can could did do does doing for from had has have he her here how i if in into is it its may more most not of on or our out over she should so than that the their them then there these they this those through to too was we were what when where which who will with you your".split(" "));
  const wordCounts = new Map<string, number>();
  const visibleText = cleanContentText(html).toLowerCase();
  const contentWords = visibleText.match(/[\p{L}][\p{L}\p{N}’'-]{2,}/gu) || [];
  for (const word of contentWords) {
    if (!stopWords.has(word)) wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
  }
  const keywordAnalysis = {
    wordCount: contentWords.length,
    topKeywords: [...wordCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([keyword, count]) => ({keyword, count})),
    note: "On-page word frequency only; not Google search volume, keyword difficulty or verified ranking position."
  };
  const sitemapPages = [...sitemapText.matchAll(/<loc[^>]*>([\s\S]*?)<\/loc>/gi)].map(match=>decodeEntities(match[1]));
  const linkedPages = links.map(tag=>attr(tag,"href")).filter(Boolean);
  const discoveredUrls = unique([url.toString(),...sitemapPages,...linkedPages].flatMap(candidate=>{
    try {
      const parsed = new URL(candidate,url);
      if (!["http:","https:"].includes(parsed.protocol) || parsed.origin !== url.origin) return [];
      parsed.hash = "";
      return [parsed.toString()];
    } catch { return []; }
  })).slice(0,31);
  const pages = await Promise.all(discoveredUrls.map(async (pageUrl,index) => {
    const source = index===0?"Current page":sitemapPages.some(candidate=>{try{return new URL(candidate,url).toString()===pageUrl}catch{return false}})?"Sitemap":"Internal link";
    try {
      const result = index===0 ? {url,response:{status:200},text:html} : await safeFetch(pageUrl,350_000,false,4500);
      const pageHtml = result.text;
      const pageTitle = cleanText((pageHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||"");
      const pageDescription = attr([...pageHtml.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).find(tag=>attr(tag,"name").toLowerCase()==="description")||"","content");
      const pageH1 = [...pageHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>cleanText(m[1])).slice(0,3);
      const pageCanonicalTag = [...pageHtml.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).find(tag=>attr(tag,"rel").toLowerCase().split(/\s+/).includes("canonical")) || "";
      const pageRobots = attr([...pageHtml.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).find(tag=>attr(tag,"name").toLowerCase()==="robots") || "","content");
      return {url:result.url.toString(),source,status:result.response.status,title:pageTitle,description:pageDescription,canonical:attr(pageCanonicalTag,"href"),robots:pageRobots||"No robots meta directive",h1:pageH1,headings:(pageHtml.match(/<h[1-6]\b/gi)||[]).length,wordCount:(cleanContentText(pageHtml).match(/[\p{L}][\p{L}\p{N}’\x27-]{2,}/gu)||[]).length,images:(pageHtml.match(/<img\b/gi)||[]).length,links:(pageHtml.match(/<a\b/gi)||[]).length};
    } catch (error) {
      return {url:pageUrl,source,status:0,title:"Could not inspect this page",description:"",canonical:"",robots:"Unavailable",h1:[],headings:0,wordCount:0,images:0,links:0,error:error instanceof Error?error.message:"Fetch failed"};
    }
  }));
  const duplicateGroups = (field: "title" | "description") => {
    const groups = new Map<string, string[]>();
    for (const page of pages) {
      const value = page[field].trim().toLowerCase();
      if (!value || page.status < 200 || page.status >= 400) continue;
      groups.set(value, [...(groups.get(value) || []), page.url]);
    }
    return [...groups.entries()].filter(([,urls]) => urls.length > 1).map(([value,urls]) => ({value,urls}));
  };
  const successfulPages = pages.filter(page=>page.status>=200&&page.status<400);
  const duplicateMetadata = {scannedPages:successfulPages.length,duplicateTitles:duplicateGroups("title"),duplicateDescriptions:duplicateGroups("description")};
  const pageQuality = {scanned:successfulPages.length,missingTitle:successfulPages.filter(page=>!page.title.trim()).length,missingDescription:successfulPages.filter(page=>!page.description.trim()).length,missingH1:successfulPages.filter(page=>page.h1.length===0).length,multipleH1:successfulPages.filter(page=>page.h1.length>1).length,missingCanonical:successfulPages.filter(page=>!page.canonical?.trim()).length,noindex:successfulPages.filter(page=>/\bnoindex\b/i.test(page.robots||"")).length,thinContent:successfulPages.filter(page=>(page.wordCount||0)<300).length,sitemapPagesNotLinkedFromHomepage:unique(sitemapPages.map(candidate=>{try{return new URL(candidate,url).toString()}catch{return ""}}).filter(Boolean)).filter(pageUrl=>!linkRecords.some(link=>link.type==="internal"&&link.url===pageUrl)&&pageUrl!==url.toString()).slice(0,100)};
  return {pageQuality,socialMetadata:{openGraph:{title:ogTitle,description:ogDescription,url:ogUrl,type:ogType,image:ogImage},twitter:{card:twitterCard,title:twitterTitle,image:twitterImage},structuredDataTypes:schemaTypes},duplicateMetadata,linkAnalysis,linkAudit:linkAuditSummary,performance:{responseTimeMs,htmlSizeBytes:new TextEncoder().encode(html).length,declaredSizeBytes:Number(headers.get("content-length")||0)||null},keywordAnalysis,pages,url:url.toString(),checkedAt:new Date().toISOString(),httpStatus:200,title,seoScore:score,summary:{cms:unique(cms),frameworks:unique(framework),plugins,theme,ads:unique(ads),tracking:unique(tracking),hosting:unique(hosting)},sections,robots:{available:!!robotsText,preview:robotsText.slice(0,1800)},sitemap:{available:/<sitemapindex|<urlset/i.test(sitemapText),preview:sitemapText.slice(0,1000)},disclaimer:"This report passively inspects publicly returned HTML and HTTP headers and fetches up to 31 same-domain URLs discovered from the page and standard sitemap. It does not execute JavaScript like a full browser, crawl every page, inspect private/admin areas, or verify ad delivery, revenue, plugin activation, rankings or vulnerabilities. Results are fingerprints and may be incomplete."};
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.url !== "string" || body.url.length > 2048) return NextResponse.json({error:"Enter a website URL."},{status:400});
  let validatedUrl = "";
  try {
    const initial = await validatePublicUrl(body.url.trim());
    validatedUrl = initial.toString();
    const cached = cache.get(initial.toString());
    if (cached && Date.now()-cached.at < 5*60*1000) return NextResponse.json(cached.data,{headers:{"Cache-Control":"no-store","X-ToolNest-Cache":"HIT"}});
    const page = await safeFetch(initial.toString(),MAX_HTML,false,5000);
    const origin = page.url.origin;
    const [robots,sitemap] = await Promise.all([
      safeFetch(origin+"/robots.txt",40_000,true,4000).then(r=>r.text).catch(()=> ""),
      safeFetch(origin+"/sitemap.xml",80_000,true,4000).then(r=>r.text).catch(()=> "")
    ]);
    const report = await analyze(page.text,page.url,page.response.headers,robots,sitemap,page.elapsedMs);
    cache.set(initial.toString(),{at:Date.now(),data:report});
    if(cache.size>100) cache.delete(cache.keys().next().value as string);
    return NextResponse.json(report,{headers:{"Cache-Control":"no-store","X-ToolNest-Cache":"MISS"}});
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to inspect this website.";
    if (/HTTP 403|denied the analyzer/i.test(message)) {
      return NextResponse.json({
        scanMode:"limited", url:validatedUrl || body.url.trim(), checkedAt:new Date().toISOString(), httpStatus:403,
        title:"Access restricted by the target website", seoScore:0,
        summary:{cms:[],frameworks:[],plugins:[],theme:"",ads:[],tracking:[],hosting:[]},
        sections:[{title:"Access & Crawl Diagnostics",items:[
          {name:"Homepage access",status:"warning",detail:"The website returned HTTP 403 to the analyzer's server-side request."},
          {name:"Likely cause",status:"possible",detail:"Bot protection, WAF rules, rate limits or datacenter-IP restrictions may block automated requests."},
          {name:"Safe fallback",status:"possible",detail:"ToolNest does not bypass CAPTCHA or access controls. Try a publicly accessible URL or an authorized data connection."},
          {name:"SEO / backlinks / rankings",status:"not-detected",detail:"Unavailable because the page could not be fetched. No ranking or backlink numbers are guessed."}
        ]}],
        pages:[], robots:{available:false,preview:"Could not be verified because the host blocks the analyzer."},
        sitemap:{available:false,preview:"Could not be verified because the host blocks the analyzer."},
        disclaimer:"Limited scan: the target denied automated access. Technologies, links, keywords and ad scripts cannot be verified. Search rankings, backlinks and ad delivery require separate authorized data sources."
      },{headers:{"Cache-Control":"no-store"}});
    }
    const status = /valid website|Only HTTP|Private|local network|standard HTTP|public IP|username|password/i.test(message)?400:/too large/i.test(message)?413:/HTTP \d+|did not return an HTML/i.test(message)?422:504;
    return NextResponse.json({error:message},{status});
  }
}
