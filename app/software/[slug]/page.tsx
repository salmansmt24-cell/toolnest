import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSoftware, softwareListings } from "@/lib/software";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return softwareListings.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getSoftware(slug);
  if (!item) return { title: "Software not found" };
  return {
    title: `${item.name}: Use Cases, Strengths & Things to Check`,
    description: `${item.summary} Learn who it may suit, key considerations and where to verify current plans.`,
    alternates: { canonical: `/software/${item.slug}` },
    openGraph: {
      type: "article",
      title: `${item.name}: Use Cases, Strengths & Things to Check`,
      description: item.summary,
      url: `/software/${item.slug}`,
    },
  };
}

export default async function SoftwareDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = getSoftware(slug);
  if (!item) notFound();

  const comparisonSlug = item.slug === "chatgpt" ? "claude" : "chatgpt";
  const comparisonName = item.slug === "chatgpt" ? "Claude" : "ChatGPT";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: item.name,
        description: item.summary,
        applicationCategory: "WebApplication",
        applicationSubCategory: item.category,
        operatingSystem: "Web browser",
        url: item.website,
        isAccessibleForFree: true,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Software directory", item: `${siteUrl}/software` },
          { "@type": "ListItem", position: 3, name: item.name, item: `${siteUrl}/software/${item.slug}` },
        ],
      },
    ],
  };

  return <main className="mx-auto max-w-5xl px-5 py-12 md:py-16">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\\\u003c") }} />\n    <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link href="/software" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300">Software directory</Link><span className="px-2">/</span><span>{item.name}</span></nav>
    <header className="mt-8 rounded-3xl border border-emerald-100 bg-[#f1f7f1] p-7 dark:border-slate-700 dark:bg-[#142033] md:p-10">
      <p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-800 dark:text-emerald-300">{item.category} software</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">{item.name}: overview and things to consider</h1>
      <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300">{item.summary}</p>
      <div className="mt-7 flex flex-wrap gap-3"><a href={item.website} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#1d5b43] px-5 py-3 text-sm font-bold text-white">Visit official website ↗</a><Link href={`/software/compare?tools=${item.slug},${comparisonSlug}`} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 dark:border-slate-600 dark:text-slate-200">Compare with {comparisonName}</Link></div>
    </header>
    <section className="mt-10 grid gap-6 md:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700"><h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Who may find it useful?</h2><p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{item.bestFor}</p></article>
      <article className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700"><h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Pricing and availability</h2><p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{item.pricingNote} Plans, usage limits and regional availability can change, so verify the latest details directly with the provider before subscribing.</p></article>
    </section>
    <section className="mt-8 grid gap-6 md:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700"><h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Potential strengths</h2><ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.strengths.map((point) => <li key={point}>✓ {point}</li>)}</ul></article>
      <article className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700"><h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Things to check before choosing</h2><ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.considerations.map((point) => <li key={point}>• {point}</li>)}</ul></article>
    </section>
    <section className="mt-8 rounded-2xl bg-slate-50 p-6 dark:bg-slate-800/60"><h2 className="text-lg font-extrabold text-slate-900 dark:text-white">How to evaluate this software</h2><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300"><li>Write down the task you need the product to perform.</li><li>Try the free tier or official demo, if available, using a realistic example.</li><li>Check export options, usage limits, privacy terms and cancellation conditions.</li><li>Compare the total cost with at least one alternative before paying.</li></ol></section>
    <p className="mt-7 text-xs leading-6 text-slate-500">Editorial note: ToolNest has not independently tested every feature described on this page. This overview is informational, not a paid endorsement or a claim that this product is best for everyone. Product details may change; verify them with the provider.</p>
    <div className="mt-8 flex flex-wrap gap-4 border-t border-slate-200 pt-6 text-sm font-bold dark:border-slate-700"><Link href="/software" className="text-emerald-700 hover:underline dark:text-emerald-300">← Browse all software</Link><Link href="/affiliate-disclosure" className="text-emerald-700 hover:underline dark:text-emerald-300">Affiliate disclosure</Link></div>
  </main>;
}
