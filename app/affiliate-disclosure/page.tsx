import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: "How ToolNest may earn commissions from eligible purchases, and how we keep recommendations transparent.",
  alternates: { canonical: "/affiliate-disclosure" },
};
export default function AffiliateDisclosurePage() {
  return <main className="mx-auto max-w-3xl px-5 py-16">
    <p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700 dark:text-emerald-300">Transparency</p>
    <h1 className="mt-3 text-4xl font-black tracking-tight">Affiliate Disclosure</h1>
    <div className="mt-8 space-y-5 text-sm leading-8 text-slate-600 dark:text-slate-300">
      <p>ToolNest may include links to products and services offered by third-party companies. Some of these are affiliate links. If you click an eligible affiliate link and make a purchase, ToolNest may receive a commission at no additional cost to you.</p>
      <p>Affiliate relationships do not guarantee a recommendation or a positive review. We aim to explain who a product may suit, its limitations, and relevant alternatives. You should check the provider&apos;s current features, pricing, terms, availability and refund policy before purchasing.</p>
      <p>Our free browser-based tools remain available independently of whether you use any third-party product. You are never required to buy anything to use ToolNest&apos;s free tools.</p>
      <p>Some affiliate programmes require approval. Links will only be added where the applicable programme permits our website and promotional method. Until approval is confirmed, buttons may link to the provider&apos;s public website or may not be displayed.</p>
      <p>Questions about this disclosure? Please use our <a className="font-bold text-emerald-700 underline dark:text-emerald-300" href="/contact">Contact page</a>.</p>
    </div>
  </main>;
}
