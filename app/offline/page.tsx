import Link from "next/link";

export const metadata = { title: "You are offline | ToolNest", robots: { index: false, follow: false } };

export default function OfflinePage() {
  return <main className="mx-auto grid min-h-[70vh] max-w-xl place-items-center px-5 py-16 text-center"><div><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-100 text-emerald-800 text-2xl font-black">T.</div><h1 className="mt-6 text-3xl font-black">You are offline</h1><p className="mt-3 leading-7 text-slate-500">ToolNest could not connect to the internet. Previously opened pages and browser-based tools may still be available. Reconnect and try again for online features.</p><Link href="/" className="btn mt-6 inline-flex">Try again</Link></div></main>;
}
