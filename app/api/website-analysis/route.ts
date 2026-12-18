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
  const normalizedInput = /^[a-z][a-z0-9+.-]*:/i.test(input) ? input : "https://" + input;
  try { url = new URL(normalizedInput); } catch { throw new Error("Enter a valid full URL, for example https://example.com"); }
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

async function safeFetch(input: string, maxBytes = MAX_HTML, allowText = false, timeoutMs = TIMEOUT_MS): Promise<{ url: URL; response: Response; text: string }> {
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
    return { url: current, response, text: new TextDecoder("utf-8", { fatal: false }).decode(bytes) };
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
function unique(items: string[]): string[] { return [...new Set(items.filter(Boolean))]; }

async function analyze(html: string, url: URL, headers: Headers, robotsText: string, sitemapText: string) {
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
  const jsonLd = [...html.matchAll(/<script\b[^>]*type\s*=\s*(['"])application\/ld\+json\1[^>]*>/gi)].length;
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
  if (/framerusercontent\.com|framer\.com\/motion|data-framer/i.test(allSources)) cms.push("Framer");
  if (/duda\.co|dudaone\.com|dmxapp/i.test(allSources)) cms.push("Duda");
  const framework: string[] = [];
  if (/__next_data__|_next\/static|next-router/i.test(allSources)) framework.push("Next.js");
  if (/__nuxt__|_nuxt\//i.test(allSources)) framework.push("Nuxt");
  if (/data-reactroot|react-dom|react\.production/i.test(allSources)) framework.push("React");
  if (/__vue__|vue\.runtime|data-v-[a-f0-9]+/i.test(allSources)) framework.push("Vue.js");
  if (/ng-version|angular\.js|ng-app/i.test(allSources)) framework.push("Angular");
  if (/_astro\/|astro-island/i.test(allSources)) framework.push("Astro");
  if (/svelte-kit|__svelte/i.test(allSources)) framework.push("SvelteKit / Svelte");
  if (/remix-run|__remixContext|data-remix/i.test(allSources)) framework.push("Remix");
  if (/gatsby-|___gatsby|gatsby-chunk/i.test(allSources)) framework.push("Gatsby");
  if (/preact|__PREACT_DEVTOOLS__/i.test(allSources)) framework.push("Preact");
  if (/solid-js|solid\.js/i.test(allSources)) framework.push("SolidJS");
  if (/qwik|qwikloader/i.test(allSources)) framework.push("Qwik");
  if (/jquery(?:\.min)?\.js|code\.jquery\.com/i.test(allSources)) framework.push("jQuery");
  if (/bootstrap(?:\.min)?\.(?:css|js)|bootstrapcdn/i.test(allSources)) framework.push("Bootstrap");
  if (/tailwindcss|tailwind\.css/i.test(allSources)) framework.push("Tailwind CSS");
  const builders: string[] = [];
  if (/elementor/i.test(allSources)) builders.push("Elementor");
  if (/wpbakery|js_composer/i.test(allSources)) builders.push("WPBakery");
  if (cms.includes("WordPress") && /et_pb_|\/wp-content\/themes\/divi(?:\/|[/?])/i.test(allSources)) builders.push("Divi");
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
  addIf(/monetag\.com|propellerads\.com/i,"Monetag / PropellerAds",ads);
  addIf(/adnxs\.com|appnexus\.com/i,"Xandr / AppNexus",ads);
  addIf(/lijit\.com|sovrn\.com/i,"Sovrn / Lijit",ads);
  addIf(/sharethrough\.com/i,"Sharethrough",ads);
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

  const ecommerce: string[] = [];
  if (/woocommerce|wc-ajax|woocommerce\.js/i.test(allSources)) ecommerce.push("WooCommerce");
  if (/cdn\.shopify\.com|shopify\.theme|shopify-section/i.test(allSources)) ecommerce.push("Shopify");
  if (/mage\/cookies|static\.magento|mage\/requirejs/i.test(allSources)) ecommerce.push("Adobe Commerce / Magento");
  if (/bigcommerce/i.test(allSources)) ecommerce.push("BigCommerce");
  if (/prestashop/i.test(allSources)) ecommerce.push("PrestaShop");
  if (/opencart|catalog\/view\/theme/i.test(allSources)) ecommerce.push("OpenCart");
  const backend: string[] = [];
  if (/x-powered-by:\s*php|php\/[0-9.]+/i.test(allSources)) backend.push("PHP");
  if (/x-powered-by:\s*express|express\.js/i.test(allSources)) backend.push("Express");
  if (/asp\.net|x-aspnet-version/i.test(allSources)) backend.push("ASP.NET");
  if (/laravel_session|csrf-token.*laravel/i.test(allSources)) backend.push("Laravel");
  if (/django|csrftoken/i.test(allSources)) backend.push("Django (possible)");
  if (/__rails|csrf-param.*authenticity_token/i.test(allSources)) backend.push("Ruby on Rails (possible)");
  const marketing: string[] = [];
  if (/js\.hs-scripts\.com|hubspot\.com/i.test(allSources)) marketing.push("HubSpot");
  if (/chimpstatic\.com|mailchimp\.com/i.test(allSources)) marketing.push("Mailchimp");
  if (/klaviyo\.com/i.test(allSources)) marketing.push("Klaviyo");
  if (/intercom\.io|widget\.intercom/i.test(allSources)) marketing.push("Intercom");
  if (/crisp\.chat|client\.crisp/i.test(allSources)) marketing.push("Crisp");
  if (/tawk\.to|embed\.tawk/i.test(allSources)) marketing.push("Tawk.to");
  const payments: string[] = [];
  if (/js\.stripe\.com|stripe\.com\/v3/i.test(allSources)) payments.push("Stripe");
  if (/paypal\.com\/sdk|paypalobjects\.com/i.test(allSources)) payments.push("PayPal");
  if (/checkout\.razorpay\.com|razorpay\.com/i.test(allSources)) payments.push("Razorpay");
  if (/braintreegateway\.com/i.test(allSources)) payments.push("Braintree");
  if (/paystack\.com/i.test(allSources)) payments.push("Paystack");
  if (/flutterwave\.com/i.test(allSources)) payments.push("Flutterwave");
  if (/sslcommerz\.com/i.test(allSources)) payments.push("SSLCOMMERZ");
  if (/bkash\.com/i.test(allSources)) payments.push("bKash");
  if (/nagad\.com/i.test(allSources)) payments.push("Nagad");
  if (/aamarpay\.com/i.test(allSources)) payments.push("aamarPay");
  if (/portwallet\.com/i.test(allSources)) payments.push("PortWallet");
  if (/paddle\.com\/checkout|cdn\.paddle\.com/i.test(allSources)) payments.push("Paddle");
  if (/lemonsqueezy\.com/i.test(allSources)) payments.push("Lemon Squeezy");
  if (/2checkout\.com|verifone\.com/i.test(allSources)) payments.push("2Checkout / Verifone");
  const versionSignals: string[] = [];
  const wpVersion = html.match(/<meta[^>]+name=["']generator["'][^>]+content=["'][^"']*WordPress\s+([0-9.]+)/i)?.[1];
  if (wpVersion) versionSignals.push("WordPress " + wpVersion);
  const jqueryVersion = html.match(/jquery-([0-9.]+)(?:\.min)?\.js/i)?.[1];
  if (jqueryVersion) versionSignals.push("jQuery " + jqueryVersion);


  // Extended passive fingerprints inspired by public technology-profiler categories.
  const cmsExtended: string[] = [];
  if (/craft\.cms|craft\.cms|craft\/app/i.test(allSources)) cmsExtended.push("Craft CMS");
  if (/typo3|typo3conf|typo3temp/i.test(allSources)) cmsExtended.push("TYPO3");
  if (/umbraco/i.test(allSources)) cmsExtended.push("Umbraco");
  if (/contentful\.com|ctfassets\.net/i.test(allSources)) cmsExtended.push("Contentful");
  if (/sanity\.io|cdn\.sanity\.io/i.test(allSources)) cmsExtended.push("Sanity");
  if (/strapi|strapi\.io/i.test(allSources)) cmsExtended.push("Strapi");
  if (/payloadcms|payload\.cms/i.test(allSources)) cmsExtended.push("Payload CMS");
  if (/directus\.io|directus/i.test(allSources)) cmsExtended.push("Directus");
  if (/hygraph\.com|graphcms/i.test(allSources)) cmsExtended.push("Hygraph");
  if (/kentico|kontent\.ai/i.test(allSources)) cmsExtended.push("Kentico");
  if (/sitecore/i.test(allSources)) cmsExtended.push("Sitecore");
  if (/concrete5|concretecms/i.test(allSources)) cmsExtended.push("Concrete CMS");
  cms.push(...cmsExtended);

  const libraries: string[] = [];
  if (/alpine(?:\.min)?\.js|x-data=/i.test(allSources)) libraries.push("Alpine.js");
  if (/htmx(?:\.min)?\.js|hx-get=/i.test(allSources)) libraries.push("htmx");
  if (/lodash(?:\.min)?\.js|lodash\.js/i.test(allSources)) libraries.push("Lodash");
  if (/gsap(?:\.min)?\.js|greensock/i.test(allSources)) libraries.push("GSAP");
  if (/three(?:\.min)?\.js|threejs/i.test(allSources)) libraries.push("Three.js");
  if (/swiper(?:\.min)?\.js|swiper-bundle/i.test(allSources)) libraries.push("Swiper");
  if (/slick(?:\.min)?\.js|slick-carousel/i.test(allSources)) libraries.push("Slick Carousel");
  if (/wow(?:\.min)?\.js|wow\.js/i.test(allSources)) libraries.push("WOW.js");
  if (/aos(?:\.min)?\.js|aos\.css/i.test(allSources)) libraries.push("AOS");
  if (/moment(?:\.min)?\.js|moment\.js/i.test(allSources)) libraries.push("Moment.js");
  if (/dayjs(?:\.min)?\.js/i.test(allSources)) libraries.push("Day.js");
  if (/chart(?:\.min)?\.js|chartjs/i.test(allSources)) libraries.push("Chart.js");
  if (/recharts/i.test(allSources)) libraries.push("Recharts");
  if (/monaco-editor|monaco\.min/i.test(allSources)) libraries.push("Monaco Editor");
  if (/codemirror/i.test(allSources)) libraries.push("CodeMirror");
  if (/firebaseapp\.com|firebase\.googleapis\.com/i.test(allSources)) libraries.push("Firebase");
  if (/supabase\.co|supabase-js/i.test(allSources)) libraries.push("Supabase");
  if (/sentry\.io|sentry-browser/i.test(allSources)) libraries.push("Sentry");
  if (/bugsnag\.com/i.test(allSources)) libraries.push("Bugsnag");

  const analyticsExtended: string[] = [];
  if (/matomo\.js|piwik\.js|_paq\.push/i.test(allSources)) analyticsExtended.push("Matomo");
  if (/plausible\.io|plausible\.js/i.test(allSources)) analyticsExtended.push("Plausible");
  if (/umami\.is|umami\.js/i.test(allSources)) analyticsExtended.push("Umami Analytics");
  if (/posthog\.com|posthog\.js/i.test(allSources)) analyticsExtended.push("PostHog");
  if (/segment\.com|analytics\.load\(/i.test(allSources)) analyticsExtended.push("Segment");
  if (/amplitude\.com|amplitude\.getinstance/i.test(allSources)) analyticsExtended.push("Amplitude");
  if (/mixpanel\.com|mixpanel\.init/i.test(allSources)) analyticsExtended.push("Mixpanel");
  if (/heap\.io|heap\.load/i.test(allSources)) analyticsExtended.push("Heap");
  tracking.push(...analyticsExtended);

  const consentTools: string[] = [];
  if (/onetrust|cookielaw\.org/i.test(allSources)) consentTools.push("OneTrust");
  if (/cookiebot|consent\.cookiebot/i.test(allSources)) consentTools.push("Cookiebot");
  if (/ iubenda |iubenda\.com/i.test(" "+allSources+" ")) consentTools.push("iubenda");
  if (/termly\.io/i.test(allSources)) consentTools.push("Termly");
  if (/cookieyes|cky-consent/i.test(allSources)) consentTools.push("CookieYes");

  const fontSignals = unique([...html.matchAll(/(?:fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.adobe\.com)/gi)].map(m=>m[0].includes("google")?"Google Fonts":m[0].includes("typekit")||m[0].includes("adobe")?"Adobe Fonts":""));
  const scriptHosts = unique(scripts.map(tag=>attr(tag,"src")).filter(Boolean).map(src=>{try{return new URL(src,url).hostname}catch{return ""}})).slice(0,40);
  const cookieNames = headers.get("set-cookie") ? headers.get("set-cookie")!.split(",").map(v=>v.trim().split("=")[0]).filter(Boolean).slice(0,20) : [];
  const scriptUrls = unique(scripts.map(tag=>attr(tag,"src")).filter(Boolean).map(src=>{try{return new URL(src,url).toString()}catch{return src}})).slice(0,30);
  const dns = await import("node:dns/promises");
  const [mxRecords, txtRecords, nsRecords] = await Promise.all([
    dns.resolveMx(url.hostname).then(rows=>rows.map(x=>x.exchange)).catch(()=>[] as string[]),
    dns.resolveTxt(url.hostname).then(rows=>rows.map(x=>x.join("")).filter(x=>/v=spf1|google-site-verification|MS=|facebook-domain-verification|atlassian-domain-verification|stripe-verification|apple-domain/i.test(x)).slice(0,12)).catch(()=>[] as string[]),
    dns.resolveNs(url.hostname).catch(()=>[] as string[])
  ]);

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
    {title:"Additional Technology Signals",items:[
      {name:"Additional CMS / headless platforms",status:cmsExtended.length?"detected":"not-detected",detail:unique(cmsExtended).join(", ")||"No additional CMS fingerprints detected."},
      {name:"JavaScript libraries & developer tools",status:libraries.length?"detected":"not-detected",detail:unique(libraries).join(", ")||"No additional library fingerprints detected."},
      {name:"Consent management platforms",status:consentTools.length?"detected":"not-detected",detail:unique(consentTools).join(", ")||"No known consent platform fingerprint detected."},
      {name:"Fonts",status:fontSignals.length?"detected":"not-detected",detail:fontSignals.join(", ")||"No known hosted font provider detected."},
      {name:"Third-party script hosts",status:scriptHosts.length?"detected":"possible",detail:scriptHosts.join(", ")||"No external script URLs exposed."},
      {name:"Public script URL inventory",status:scriptUrls.length?"detected":"possible",detail:scriptUrls.length+" unique script URL(s) exposed in the initial HTML.",evidence:scriptUrls.join("\n")},
      {name:"Cookie names",status:cookieNames.length?"detected":"possible",detail:cookieNames.join(", ")||"No Set-Cookie header observed."}
    ]},
    {title:"DNS & Email Infrastructure",items:[
      {name:"Mail providers (MX)",status:mxRecords.length?"detected":"possible",detail:mxRecords.join(", ")||"No MX records found."},
      {name:"Domain verification / SPF signals",status:txtRecords.length?"detected":"possible",detail:txtRecords.join(" · ")||"No selected TXT verification/SPF records found."},
      {name:"Nameservers",status:nsRecords.length?"detected":"possible",detail:nsRecords.join(", ")||"No nameserver records found."}
    ]},

    {title:"CMS & Website Platform",items:[{name:"Content management system",status:cms.length?"detected":"possible",detail:cms.length?unique(cms).join(", "):"No common CMS fingerprint detected. Could be custom-built or the CMS may hide its fingerprints."},{name:"Page builder",status:builders.length?"detected":"not-detected",detail:builders.length?unique(builders).join(", "):"No known page builder fingerprint detected."},{name:"WordPress theme",status:theme?"detected":cms.includes("WordPress")?"possible":"not-detected",detail:theme||"Theme could not be identified from public asset URLs."},{name:"WordPress plugins",status:plugins.length?"detected":cms.includes("WordPress")?"possible":"not-detected",detail:plugins.length?plugins.length+" plugin path(s) exposed in public HTML/assets.": "No plugin paths exposed. Private or inactive plugins cannot be seen.",evidence:plugins.join(", ")}]},
    {title:"Frameworks & Frontend Libraries",items:[{name:"Detected technologies",status:framework.length?"detected":"possible",detail:unique(framework).join(", ")||"No common framework/library fingerprint detected."},{name:"Scripts",status:"good",detail:scripts.length+" script tag(s) found."},{name:"Stylesheets",status:"good",detail:styles.length+" stylesheet link(s) found."}]},
    {title:"Ecommerce & Payments",items:[{name:"Ecommerce platforms",status:ecommerce.length?"detected":"not-detected",detail:unique(ecommerce).join(", ")||"No public ecommerce fingerprints detected.",evidence:unique(ecommerce).join(", ")},{name:"Payment providers",status:payments.length?"detected":"not-detected",detail:unique(payments).join(", ")||"No public payment provider fingerprints detected.",evidence:unique(payments).join(", ")}]},
    {title:"Backend & Server Technologies",items:[{name:"Backend fingerprints",status:backend.length?"detected":"possible",detail:unique(backend).join(", ")||"Backend technology is not exposed in public responses."},{name:"Version signals",status:versionSignals.length?"detected":"possible",detail:unique(versionSignals).join(", ")||"No reliable public version string found."}]},
    {title:"Marketing & Customer Support",items:[{name:"Marketing / CRM / chat",status:marketing.length?"detected":"not-detected",detail:unique(marketing).join(", ")||"No common marketing or support fingerprint detected."}]},
    {title:"SEO & Search Readiness",items:seoChecks},
    {title:"Advertising & Monetization Signals",items:[{name:"Ad networks",status:ads.length?"detected":"not-detected",detail:ads.length?unique(ads).join(", "):"No known advertising network script or domain was detected in the fetched HTML."},{name:"Ad / tracking tags",status:tracking.length?"detected":"not-detected",detail:tracking.length?unique(tracking).join(", "):"No common analytics or marketing pixel was detected."},{name:"Important note",status:"possible",detail:"A script fingerprint does not prove ads are approved, active, visible, earning revenue or receiving impressions. Ads may load after JavaScript, consent or user interaction."}]},
    {title:"Hosting, CDN & Server",items:[{name:"Hosting / CDN signals",status:hosting.length?"detected":"possible",detail:unique(hosting).join(", ")||"No common hosting/CDN fingerprint detected."},{name:"Server header",status:server?"detected":"not-detected",detail:server||"Server header hidden."},{name:"X-Powered-By",status:powered?"detected":"not-detected",detail:powered||"Technology header hidden."},{name:"HTTP protocol",status:url.protocol==="https:"?"good":"warning",detail:url.protocol==="https:"?"HTTPS connection used.":"Page was loaded over HTTP, not HTTPS."}]},
    {title:"Security Headers",items:securityHeaders.map(([key,label])=>({name:label,status:headers.has(key.toLowerCase())?"good":"warning",detail:headers.has(key.toLowerCase())?"Header is present.":"Header not observed on this response.",evidence:headers.get(key.toLowerCase())||undefined}))},
    {title:"Page & Content Overview",items:[{name:"Page title",status:title?"detected":"not-detected",detail:title||"No title."},{name:"Headings",status:"good",detail:"H1: "+h1.length+" · Images: "+images.length+" · Links: "+links.length},{name:"HTML language",status:lang?"detected":"not-detected",detail:lang||"Not specified."},{name:"Fetched page size",status:"good",detail:Math.round(new TextEncoder().encode(html).length/1024)+" KB of HTML inspected."}]}
  ];
  const sitemapPages = [...sitemapText.matchAll(/<loc[^>]*>([\s\S]*?)<\/loc>/gi)].map(match=>decodeEntities(match[1])).filter(candidate=>{try{return !/\.xml$/i.test(new URL(candidate,url).pathname)}catch{return false}});
  const linkedPages = links.map(tag=>attr(tag,"href")).filter(Boolean);
  const discoveredUrls = unique([url.toString(),...sitemapPages,...linkedPages].flatMap(candidate=>{
    try {
      const parsed = new URL(candidate,url);
      if (!["http:","https:"].includes(parsed.protocol) || parsed.origin !== url.origin) return [];
      parsed.hash = "";
      return [parsed.toString()];
    } catch { return []; }
  })).slice(0,10);
  const pages = await Promise.all(discoveredUrls.map(async (pageUrl,index) => {
    const source = index===0?"Current page":sitemapPages.some(candidate=>{try{return new URL(candidate,url).toString()===pageUrl}catch{return false}})?"Sitemap":"Internal link";
    try {
      const result = index===0 ? {url,response:{status:200},text:html} : await safeFetch(pageUrl,350_000,false,1800);
      const pageHtml = result.text;
      const pageTitle = cleanText((pageHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||"");
      const pageDescription = attr([...pageHtml.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).find(tag=>attr(tag,"name").toLowerCase()==="description")||"","content");
      const pageH1 = [...pageHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>cleanText(m[1])).slice(0,3);
      return {url:result.url.toString(),source,status:result.response.status,title:pageTitle,description:pageDescription,h1:pageH1,headings:(pageHtml.match(/<h[1-6]\b/gi)||[]).length,images:(pageHtml.match(/<img\b/gi)||[]).length,links:(pageHtml.match(/<a\b/gi)||[]).length};
    } catch (error) {
      return {url:pageUrl,source,status:0,title:"Could not inspect this page",description:"",h1:[],headings:0,images:0,links:0,error:error instanceof Error?error.message:"Fetch failed"};
    }
  }));
  return {scanMode:"full",pages,url:url.toString(),checkedAt:new Date().toISOString(),httpStatus:200,title,seoScore:score,summary:{cms:unique(cms),frameworks:unique(framework),plugins,theme,ads:unique(ads),tracking:unique(tracking),hosting:unique(hosting)},sections,robots:{available:!!robotsText,preview:robotsText.slice(0,1800)},sitemap:{available:/<sitemapindex|<urlset/i.test(sitemapText),preview:sitemapText.slice(0,1000)},disclaimer:"This report passively inspects publicly returned HTML and HTTP headers and fetches up to 31 same-domain URLs discovered from the page and sitemap sources. It does not execute JavaScript like a full browser, crawl every page, inspect private/admin areas, or verify ad delivery, revenue, plugin activation, rankings or vulnerabilities. Results are fingerprints and may be incomplete."};
}


async function buildLimitedReport(url: URL, status: number, reason: string) {
  const host = url.hostname;
  const [addresses, nameservers, mail] = await Promise.all([
    lookup(host,{all:true,verbatim:true}).then(rows=>rows.map(row=>row.address)).catch(()=>[] as string[]),
    import("node:dns/promises").then(d=>d.resolveNs(host)).catch(()=>[] as string[]),
    import("node:dns/promises").then(d=>d.resolveMx(host)).then(rows=>rows.map(row=>row.exchange)).catch(()=>[] as string[])
  ]);
  return {
    scanMode:"limited",url:url.toString(),checkedAt:new Date().toISOString(),httpStatus:status,
    title:"Limited scan — website blocked automated access",seoScore:0,
    summary:{cms:[],frameworks:[],plugins:[],theme:"",ads:[],tracking:[],hosting:[]},
    sections:[
      {title:"HTTP Access",items:[{name:"Website response",status:"warning",detail:"The target returned HTTP "+status+"."},{name:"Access limitation",status:"possible",detail:reason}]},
      {title:"DNS & Domain Infrastructure",items:[
        {name:"IP addresses",status:addresses.length?"detected":"possible",detail:addresses.join(", ")||"No address records returned."},
        {name:"Nameservers",status:nameservers.length?"detected":"possible",detail:nameservers.join(", ")||"No nameserver records returned."},
        {name:"Mail exchangers",status:mail.length?"detected":"possible",detail:mail.join(", ")||"No MX records returned."}
      ]},
      {title:"Technology Detection",items:[{name:"CMS, frameworks, plugins and scripts",status:"possible",detail:"Not inspected because readable public HTML was unavailable. No technology detections are fabricated."}]}
    ],
    pages:[],robots:{available:false,preview:""},sitemap:{available:false,preview:""},
    disclaimer:"Limited mode: the website blocked the analyzer server's HTTP request. This report contains DNS data only and does not claim to identify its CMS, framework, plugins, advertising or analytics. The analyzer does not bypass CAPTCHA, authentication, bot protection or access restrictions."
  };
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.url !== "string" || body.url.length > 2048) return NextResponse.json({error:"Enter a website URL."},{status:400});
  const rawInput = body.url.trim();
  const normalizedInput = /^[a-z][a-z0-9+.-]*:/i.test(rawInput) ? rawInput : "https://" + rawInput;
  try {
    const initial = await validatePublicUrl(normalizedInput);
    const cached = cache.get(initial.toString());
    if (cached && Date.now()-cached.at < 5*60*1000) return NextResponse.json(cached.data,{headers:{"Cache-Control":"no-store","X-ToolNest-Cache":"HIT"}});
    const page = await safeFetch(initial.toString(),MAX_HTML,false,3500);
    const origin = page.url.origin;
    const [robots, primarySitemap] = await Promise.all([
      safeFetch(origin+"/robots.txt",40_000,true,1500).then(r=>r.text).catch(()=> ""),
      safeFetch(origin+"/sitemap.xml",80_000,true,1500).then(r=>r.text).catch(()=> "")
    ]);
    const robotsSitemaps = [...robots.matchAll(/^sitemap:\s*(https?:\/\/\S+)/gim)].map(m=>m[1]);
    const indexSitemaps = [...primarySitemap.matchAll(/<loc[^>]*>([\s\S]*?)<\/loc>/gi)].map(m=>decodeEntities(m[1])).filter(u=>/\.xml(?:\?|$)/i.test(u));
    const sitemapRefs = unique([...robotsSitemaps,...indexSitemaps]).slice(0,10);
    const extraSitemaps = await Promise.all(sitemapRefs.map(u=>safeFetch(u,80_000,true,1500).then(r=>r.text).catch(()=> "")));
    const sitemap = [primarySitemap,...extraSitemaps].filter(Boolean).join("\n");
    const report = await analyze(page.text,page.url,page.response.headers,robots,sitemap);
    cache.set(initial.toString(),{at:Date.now(),data:report});
    if(cache.size>100) cache.delete(cache.keys().next().value as string);
    return NextResponse.json(report,{headers:{"Cache-Control":"no-store","X-ToolNest-Cache":"MISS"}});
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to inspect this website.";
    const status = /valid full URL|Only HTTP|Private|local network|standard HTTP|public IP|username|password/i.test(message)?400:/too large/i.test(message)?413:/HTTP \d+|did not return an HTML/i.test(message)?422:504;
    if (/HTTP (401|403|429)/i.test(message)) {
      const limited = await buildLimitedReport(new URL(normalizedInput), Number(message.match(/HTTP (\d+)/i)?.[1] || 403), message);
      return NextResponse.json(limited,{headers:{"Cache-Control":"no-store","X-ToolNest-Scan-Mode":"limited"}});
    }
    return NextResponse.json({error:message},{status});
  }
}
