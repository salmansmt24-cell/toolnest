import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { softwareListings } from "@/lib/software";

export const metadata: Metadata = {
  title: "Compare AI & Software Tools Side by Side",
  description: "Compare software use cases, strengths, limitations and official pricing information before choosing a tool.",
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ tools?: string }> };

export default async function CompareSoftwarePage({ searchParams }: Props) {
  const params = await searchParams;
  const slugs = [...new Set((params.tools || "").split(",").filter(Boolean))].slice(0, 4);
  const selected = slugs.map((slug) => softwareListings.find((item) => item.slug === slug)).filter((item): item is (typeof softwareListings)[number] => Boolean(item));
  if (selected.length < 2) notFound();

  const rows = [
    { label: "Category", value: (item: typeof selected[number]) => item.category },
    { label: "Best for", value: (item: typeof selected[number]) => item.bestFor },
    { label: "Overview", value: (item: typeof selected[number]) => item.summary },
    { label: "Pricing to verify", value: (item: typeof selected[number]) => item.pricingNote },
  ];

  return <main className="mx-auto max-w-7xl px-5 py-12 md:py-16">
    <Link href="/software" className="text-sm font-bold text-emerald-700 hover:underline dark:text-emerald-300">← Back to software directory</Link>
    <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">Compare software</h1>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">A side-by-side editorial comparison of the selected products. This is not a paid test or a ranking. Confirm current features, plan limits and pricing with each provider.</p>
    <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <thead><tr className="bg-slate-50 dark:bg-slate-800"><th className="w-40 p-4 font-bold">Compare</th>{selected.map((item) => <th key={item.slug} className="p-4 text-base font-extrabold text-slate-900 dark:text-white">{item.name}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => <tr key={row.label} className="border-t border-slate-200 align-top dark:border-slate-700"><th className="bg-slate-50 p-4 font-bold dark:bg-slate-800">{row.label}</th>{selected.map((item) => <td key={item.slug} className="p-4 leading-6 text-slate-600 dark:text-slate-300">{row.value(item)}</td>)}</tr>)}
          <tr className="border-t border-slate-200 align-top dark:border-slate-700"><th className="bg-slate-50 p-4 font-bold dark:bg-slate-800">Strengths</th>{selected.map((item) => <td key={item.slug} className="p-4"><ul className="space-y-2 text-slate-600 dark:text-slate-300">{item.strengths.map((point) => <li key={point}>• {point}</li>)}</ul></td>)}</tr>
          <tr className="border-t border-slate-200 align-top dark:border-slate-700"><th className="bg-slate-50 p-4 font-bold dark:bg-slate-800">Considerations</th>{selected.map((item) => <td key={item.slug} className="p-4"><ul className="space-y-2 text-slate-600 dark:text-slate-300">{item.considerations.map((point) => <li key={point}>• {point}</li>)}</ul></td>)}</tr>
          <tr className="border-t border-slate-200 dark:border-slate-700"><th className="bg-slate-50 p-4 font-bold dark:bg-slate-800">Official website</th>{selected.map((item) => <td key={item.slug} className="p-4"><a href={item.website} target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-700 underline dark:text-emerald-300">Visit {item.name}</a></td>)}</tr>
        </tbody>
      </table>
    </div>
    <p className="mt-5 text-xs leading-6 text-slate-500">ToolNest has not independently tested every feature listed here. Product details can change, and your experience may vary by country, account and plan.</p>
  </main>;
}
