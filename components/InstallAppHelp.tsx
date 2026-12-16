"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export default function InstallAppHelp() {
  const [ios, setIos] = useState(false);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const isAppleMobile = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIos(isAppleMobile && !(navigator as Navigator & { standalone?: boolean }).standalone);
    const onPrompt = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setExpanded(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (installed || (!ios && !prompt)) return null;

  async function install() {
    if (!prompt) { setExpanded((value) => !value); return; }
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setPrompt(null);
  }

  return <aside className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900 dark:bg-emerald-950/25" aria-label="Install ToolNest">
    <div className="flex items-start gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-700 text-white"><Download size={20}/></span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-emerald-950 dark:text-emerald-100">Keep ToolNest on your home screen</p>
        <p className="mt-1 text-sm leading-6 text-emerald-900/75 dark:text-emerald-200/80">Open your favourite browser tools like an app, without searching for the website each time.</p>
        <button type="button" onClick={() => void install()} className="mt-3 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-900">{prompt ? "Install ToolNest" : "Show install steps"}</button>
      </div>
      <button type="button" aria-label="Close install help" onClick={() => setInstalled(true)} className="rounded-lg p-1 text-emerald-800 hover:bg-emerald-100 dark:text-emerald-200 dark:hover:bg-emerald-900"><X size={18}/></button>
    </div>
    {expanded && <div className="mt-4 rounded-xl bg-white/80 p-4 text-sm leading-7 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
      {ios ? <><p className="font-bold">iPhone / iPad Safari</p><ol className="mt-2 list-decimal space-y-1 pl-5"><li>Open ToolNest in Safari.</li><li>Tap the Share icon <Share size={15} className="inline"/>.</li><li>Scroll and choose “Add to Home Screen”.</li><li>Tap “Add”. ToolNest will appear on your Home Screen.</li></ol><p className="mt-2 text-xs text-slate-500">iOS requires Safari for the full Add to Home Screen flow.</p></> : <><p className="font-bold">Install from your browser</p><p>Open the browser menu and choose “Install app” or “Add to Home screen”. The exact wording depends on your browser.</p></>}
    </div>}
  </aside>;
}
