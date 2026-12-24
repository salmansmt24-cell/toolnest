import type { Metadata } from "next";
import SoftwareDirectory from "@/components/SoftwareDirectory";

export const metadata: Metadata = {
  title: "AI & Software Directory: Compare Popular Tools",
  description: "Explore AI assistants, writing, research, design, productivity and marketing software. Filter listings and compare up to four tools side by side.",
  alternates: { canonical: "/software" },
};

type Props = { searchParams: Promise<{ q?: string }> };\n\nexport default async function SoftwarePage({ searchParams }: Props) {\n  const params = await searchParams;
  return <main className="min-h-screen">
    <section className="site-gradient px-5 py-14 dark:bg-[#101e2d] md:py-20">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-violet-700 dark:text-violet-300">ToolNest software library</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-black tracking-tight text-slate-950 dark:text-white md:text-6xl">Find software that fits the work.</h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">Explore AI assistants and software for writing, research, design, productivity and marketing. Compare the practical use cases and limitations before choosing a product.</p>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-5 py-10 md:py-14"><SoftwareDirectory initialQuery={params.q ?? ""}/></section>
  </main>;
}
