import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ExternalLink, Info } from "lucide-react";

const hostingerAffiliateUrl = process.env.NEXT_PUBLIC_HOSTINGER_AFFILIATE_URL;

export const metadata: Metadata = {
  title: "Hostinger Review: Plans, Renewal Costs & What to Check",
  description:
    "A transparent Hostinger hosting evaluation guide. Compare hosting types, renewal pricing, backups, resource limits, support and refund conditions before buying.",
  alternates: { canonical: "/hosting/hostinger-review" },
};

const checks = [
  {
    title: "Total cost, not just the introductory price",
    detail:
      "Compare the checkout total, billing period, taxes, domain or email add-ons, and the renewal price. A low first-term price does not tell you what the service will cost later.",
  },
  {
    title: "Resources and usage limits",
    detail:
      "Check the exact website count, storage, inode/file limits, bandwidth or visitor guidance, PHP workers and other limits shown for the selected plan. Match them to your actual workload.",
  },
  {
    title: "Backups and restoration",
    detail:
      "Confirm backup frequency, retention, restore steps and whether restoring a backup costs extra. Keep an independent backup for important websites.",
  },
  {
    title: "Performance and data-centre location",
    detail:
      "Choose a data-centre location close to your main visitors when available. Test your own website after setup; marketing descriptions are not a substitute for real measurements.",
  },
  {
    title: "Migration, SSL and email",
    detail:
      "Check whether migration assistance, SSL certificates, email accounts and CDN features are included in the exact plan and whether any limits apply.",
  },
  {
    title: "Support and cancellation",
    detail:
      "Review current support channels, availability, refund eligibility, exclusions and cancellation steps before paying.",
  },
];

const faqs = [
  {
    question: "Is Hostinger suitable for every website?",
    answer:
      "No single host is right for every project. A small portfolio or blog may have different needs from a high-traffic store, a custom application or a service that requires root-level server control. Compare shared, cloud and VPS options against your workload.",
  },
  {
    question: "Should I choose a plan based only on the first-month or first-term price?",
    answer:
      "No. Check the full amount due today, the length of the initial term, the renewal amount, taxes and any optional extras. Compare the total cost over the period you expect to use the service.",
  },
  {
    question: "Can I rely only on the hosting provider's backups?",
    answer:
      "Keep an independent backup of important site files and databases. Before relying on any backup service, verify its schedule, retention and restore process with the provider.",
  },
  {
    question: "Does this page contain a referral link or a hands-on test?",
    answer:
      "No. This is an editorial evaluation checklist, not a hands-on performance test or a claim of personal customer experience. ToolNest does not use a personal Hostinger referral link on this commercial website. Any future affiliate link will be added only after approval and only if the applicable programme permits this website and promotion method.",
  },
];

export default function HostingerReviewPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-700">
        Web hosting guide
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">
        Hostinger hosting: what to check before you buy
      </h1>
      <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">
        Hostinger offers several hosting categories, but the right option depends on
        your website, expected traffic, technical requirements and budget. This is
        an editorial buying checklist—not a hands-on product test, paid endorsement
        or claim that one plan is best for everyone.
      </p>
      <p className="mt-3 text-xs text-slate-500">
        Guide reviewed: 24 December 2026 · Prices and plan limits are not quoted
        because they can vary by country, offer and billing term.
      </p>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#142033]">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Compare these six things
        </h2>
        <div className="mt-5 space-y-5">
          {checks.map((item) => (
            <div key={item.title} className="flex gap-3">
              <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Which hosting type should you compare?
        </h2>
        <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <p>
            <strong className="text-slate-900 dark:text-white">Shared hosting:</strong>{" "}
            worth comparing for smaller websites with straightforward requirements
            and a limited budget. Review resource limits carefully.
          </p>
          <p>
            <strong className="text-slate-900 dark:text-white">WordPress hosting:</strong>{" "}
            compare the WordPress-specific management features, backups, staging
            options and plugin or resource restrictions included in the plan.
          </p>
          <p>
            <strong className="text-slate-900 dark:text-white">Cloud hosting:</strong>{" "}
            consider it when a project needs more resources or room to grow, while
            checking the actual scaling model and included limits.
          </p>
          <p>
            <strong className="text-slate-900 dark:text-white">VPS hosting:</strong>{" "}
            compare it when you need greater server control and have the skills or
            support to manage that environment.
          </p>
        </div>
      </section>

      <section className="mt-9 rounded-2xl bg-slate-50 p-6 dark:bg-slate-800/60">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Before checkout
        </h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <li>Select your country and the exact plan you intend to buy.</li>
          <li>Record the amount due today and the renewal amount.</li>
          <li>Read the plan&apos;s resource limits and backup details.</li>
          <li>Confirm tax, payment options, refund eligibility and exclusions.</li>
          <li>Save a copy of the order summary and terms shown at checkout.</li>
        </ol>
      </section>

      <section className="mt-9">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Frequently asked questions
        </h2>
        <div className="mt-4 space-y-5">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Official information to verify
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <li>
            <a className="font-semibold text-emerald-700 underline" href="https://www.hostinger.com/" target="_blank" rel="nofollow noopener">
              Hostinger official website
            </a>{" "}
            — current products, plan options and checkout prices.
          </li>
          <li>
            <a className="font-semibold text-emerald-700 underline" href="https://www.hostinger.com/support/6080777-how-to-use-the-referral-program-at-hostinger/" target="_blank" rel="nofollow noopener">
              Hostinger referral programme guidance
            </a>{" "}
            — explains referral-use restrictions and the distinction from its affiliate programme.
          </li>
          <li>
            <a className="font-semibold text-emerald-700 underline" href="https://www.hostinger.com/support/1583642-how-to-join-the-hostinger-affiliate-program/" target="_blank" rel="nofollow noopener">
              Hostinger affiliate programme eligibility
            </a>{" "}
            — check the current application requirements.
          </li>
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        {hostingerAffiliateUrl ? (
          <a href={hostingerAffiliateUrl} rel="sponsored nofollow noopener" target="_blank" className="inline-flex items-center gap-2 rounded-xl bg-[#1d5b43] px-5 py-3 font-bold text-white">
            Check Hostinger plans <ExternalLink size={16} />
          </a>
        ) : (
          <a href="https://www.hostinger.com/" rel="nofollow noopener" target="_blank" className="inline-flex items-center gap-2 rounded-xl bg-[#1d5b43] px-5 py-3 font-bold text-white">
            Visit Hostinger <ExternalLink size={16} />
          </a>
        )}
      </div>
      <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-slate-500">
        <Info className="mt-1 h-4 w-4 shrink-0" />
        ToolNest may earn a commission only from eligible affiliate links added after
        programme approval. No referral reward is claimed on this page. Read our{" "}
        <Link className="underline" href="/affiliate-disclosure">affiliate disclosure</Link>.
      </p>
      <p className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link className="font-bold text-emerald-700 underline" href="/hosting">
          More hosting guides
        </Link>
        <a className="inline-flex items-center gap-1 font-bold text-emerald-700 underline" href="https://www.hostinger.com/affiliates" target="_blank" rel="nofollow noopener">
          Hostinger affiliate programme <ArrowUpRight size={14} />
        </a>
      </p>
    </main>
  );
}
