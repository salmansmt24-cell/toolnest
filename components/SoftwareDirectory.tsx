"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Search, SlidersHorizontal, X } from "lucide-react";
import { softwareCategories, softwareListings } from "@/lib/software";

export default function SoftwareDirectory({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = useMemo(() => softwareListings.filter((item) => {
    const matchesCategory = category === "all" || item.category === category;
    const haystack = [item.name, item.summary, item.bestFor, item.category, ...item.strengths].join(" ").toLowerCase();
    return matchesCategory && haystack.includes(query.trim().toLowerCase());
  }), [category, query]);

  function toggle(slug: string) {
    setSelected((current) => current.includes(slug)
      ? current.filter((item) => item !== slug)
      : current.length < 4 ? [...current, slug] : current);
  }

  return (
    <div>
      <div className="mx-auto max-w-3xl">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19}/>
          <label className="sr-only" htmlFor="software-search">Search software</label>
          <input id="software-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search software, use cases or features…" className="field py-4 pl-12 pr-4"/>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <SlidersHorizontal size={16}/>
          <label htmlFor="software-category" className="font-semibold">Category</label>
          <select id="software-category" className="field max-w-full py-2" value={category} onChange={(event) => setCategory(event.target.value)}>
            {softwareCategories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <span className="ml-auto">{filtered.length} listings</span>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="sticky top-20 z-20 mx-auto mt-5 flex max-w-6xl flex-wrap items-center gap-3 rounded-2xl border border-violet-200 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-violet-900 dark:bg-slate-900/95">
          <span className="text-sm font-bold">{selected.length}/4 selected</span>
          <div className="flex flex-1 flex-wrap gap-2">
            {selected.map((slug) => {
              const item = softwareListings.find((entry) => entry.slug === slug)!;
              return <span key={slug} className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-200">{item.name}<button onClick={() => toggle(slug)} aria-label={`Remove ${item.name}`}><X size={13}/></button></span>;
            })}
          </div>
          <Link href={`/software/compare?tools=${selected.join(",")}`} className="rounded-xl bg-[#5426c8] px-4 py-2 text-sm font-bold text-white">Compare selected</Link>
          <button onClick={() => setSelected([])} className="text-xs font-semibold text-slate-500 hover:text-slate-900">Clear</button>
        </div>
      )}

      {filtered.length ? <div className="mx-auto mt-7 grid max-w-6xl gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => {
          const isSelected = selected.includes(item.slug);
          return <article key={item.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg dark:border-slate-700 dark:bg-[#142033]">
            <div className="flex items-start justify-between gap-3">
              <div><span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">{softwareCategories.find((entry) => entry.value === item.category)?.label}</span><h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">{item.name}</h2></div>
              <button onClick={() => toggle(item.slug)} aria-pressed={isSelected} className={isSelected ? "rounded-xl bg-violet-700 p-2 text-white" : "rounded-xl border border-slate-200 p-2 text-slate-600 hover:border-violet-400 dark:border-slate-600 dark:text-slate-300"} aria-label={isSelected ? `Remove ${item.name} from comparison` : `Add ${item.name} to comparison`}><Check size={17}/></button>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.summary}</p>
            <p className="mt-4 text-sm"><strong className="text-slate-900 dark:text-white">Best for:</strong> <span className="text-slate-600 dark:text-slate-300">{item.bestFor}</span></p>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-600 dark:text-slate-300">{item.strengths.slice(0, 3).map((point) => <li key={point} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-violet-600"/>{point}</li>)}</ul>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
              <div className="flex flex-wrap items-center gap-3"><Link href={`/software/${item.slug}`} className="text-sm font-bold text-slate-700 hover:text-violet-700 hover:underline dark:text-slate-200">Overview</Link><a href={item.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-violet-700 hover:underline dark:text-violet-300">Official website <ArrowUpRight size={15}/></a></div>
              <button onClick={() => toggle(item.slug)} className={isSelected ? "text-xs font-bold text-violet-700 dark:text-violet-300" : "text-xs font-bold text-slate-500 hover:text-violet-700"}>{isSelected ? "Selected" : "Add to compare"}</button>
            </div>
          </article>;
        })}
      </div> : <div className="mt-8 rounded-2xl border border-dashed border-slate-300 px-5 py-14 text-center dark:border-slate-700"><p className="font-bold">No matching software found</p><p className="mt-1 text-sm text-slate-500">Try a different search or category.</p><button onClick={() => {setQuery("");setCategory("all");}} className="mt-4 text-sm font-bold text-violet-700">Clear filters</button></div>}
      <p className="mx-auto mt-6 max-w-6xl text-xs leading-6 text-slate-500">Listings are editorial starting points, not rankings or hands-on test results. Features, regional availability and pricing can change; confirm details on each provider&apos;s official website.</p>
    </div>
  );
}
