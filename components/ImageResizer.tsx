"use client";
import { useEffect, useState } from "react";
import { Download, RefreshCw, ShieldCheck } from "lucide-react";
import FileUploadPanel from "./FileUploadPanel";

type Result = { url: string; blob: Blob; width: number; height: number };
const formatSize = (bytes: number) => bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + " KB" : (bytes / 1024 / 1024).toFixed(2) + " MB";

export default function ImageResizer() {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(96);
  const [mode, setMode] = useState<"compress" | "resize">("compress");
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [keepRatio, setKeepRatio] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("প্রথমে একটি ছবি নির্বাচন করুন।");
  const [originalUrl, setOriginalUrl] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!files[0]) { setOriginalUrl(""); return; }
    const url = URL.createObjectURL(files[0]);
    setOriginalUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [files]);
  useEffect(() => () => { if (result?.url) URL.revokeObjectURL(result.url); }, [result]);

  const process = async () => {
    const file = files[0];
    if (!file) { setError("প্রথমে একটি ছবি নির্বাচন করুন।"); return; }
    setBusy(true); setError(""); setResult(null); setStatus("ছবির আসল dimensions পড়া হচ্ছে…");
    try {
      const source = URL.createObjectURL(file);
      const image = new Image(); image.src = source;
      try {
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error("ছবিটি খোলা যায়নি। অন্য ছবি দিয়ে চেষ্টা করুন।"));
        });
      } finally {
        URL.revokeObjectURL(source);
      }
      const originalWidth = image.naturalWidth, originalHeight = image.naturalHeight;
      let outWidth = originalWidth, outHeight = originalHeight;
      if (mode === "resize") {
        outWidth = Math.max(1, Math.round(width));
        outHeight = keepRatio ? Math.max(1, Math.round(originalHeight * outWidth / originalWidth)) : Math.max(1, Math.round(height));
      }
      if (outWidth * outHeight > 40000000) throw new Error("নির্বাচিত dimensions অনেক বড়। ছোট dimensions দিন।");
      setStatus("উচ্চ মান বজায় রেখে নতুন image তৈরি হচ্ছে…");
      const canvas = document.createElement("canvas"); canvas.width = outWidth; canvas.height = outHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("এই browser-এ image processing সমর্থিত নয়।");
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, outWidth, outHeight);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
        value => value ? resolve(value) : reject(new Error("নতুন image তৈরি করা যায়নি।")),
        "image/webp", quality / 100
      ));
      const url = URL.createObjectURL(blob);
      setResult({ url, blob, width: outWidth, height: outHeight });
      const saved = file.size ? (1 - blob.size / file.size) * 100 : 0;
      setStatus(blob.size < file.size
        ? "সম্পন্ন — ফাইলের সাইজ " + saved.toFixed(1) + "% কমেছে। High-quality WebP তৈরি হয়েছে।"
        : "Output তৈরি হয়েছে, তবে এই ছবিতে সাইজ কমেনি। Quality কমিয়ে আবার চেষ্টা করতে পারেন।");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ছবি প্রসেস করা যায়নি।");
      setStatus("প্রসেসিং সম্পন্ন হয়নি।");
    } finally { setBusy(false); }
  };

  const download = () => {
    if (!result) return;
    const link = document.createElement("a"); link.href = result.url;
    link.download = (files[0]?.name.replace(/\.[^.]+$/, "") || "toolnest-image") + ".webp";
    link.click();
  };

  return <section className="space-y-6" aria-label="Image resizer workspace">
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
      <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-300"/><div><h2 className="font-bold">ছবির quality ঠিক রেখে file size কমান</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Default mode-এ ছবির original width ও height অপরিবর্তিত থাকবে। High-quality WebP format ব্যবহার করে file size কমানোর চেষ্টা হবে।</p></div></div>
    </div>
    <FileUploadPanel files={files} onFilesChange={next => { setFiles(next); setResult(null); setError(""); setStatus("ছবি নির্বাচন করা হয়েছে। এখন mode বেছে নিন।"); }} accept="image/jpeg,image/png,image/webp" multiple={false} imageMode progress={busy ? 55 : result ? 100 : 0} status={status}/>
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900/40">
      <div><h3 className="font-bold">আপনি কী করতে চান?</h3><p className="mt-1 text-sm text-slate-500">File size কমাতে প্রথম অপশনটি ব্যবহার করুন।</p></div>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => setMode("compress")} className={mode === "compress" ? "rounded-xl border-2 border-emerald-600 bg-emerald-50 p-4 text-left dark:bg-emerald-950/30" : "rounded-xl border border-slate-200 p-4 text-left dark:border-slate-700"}><b className="block">File size কমান</b><span className="mt-1 block text-xs text-slate-500">Original dimensions একই থাকবে</span></button>
        <button type="button" onClick={() => setMode("resize")} className={mode === "resize" ? "rounded-xl border-2 border-emerald-600 bg-emerald-50 p-4 text-left dark:bg-emerald-950/30" : "rounded-xl border border-slate-200 p-4 text-left dark:border-slate-700"}><b className="block">Dimensions পরিবর্তন</b><span className="mt-1 block text-xs text-slate-500">Width/height কমিয়ে image resize</span></button>
      </div>
      {mode === "resize" && <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900 dark:bg-emerald-950/20"><p className="mb-3 text-sm font-bold">Custom image size</p><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Width (px)<input className="field mt-1" type="number" min="1" max="12000" value={width} onChange={e => setWidth(Number(e.target.value))}/></label><label className="text-sm font-medium">Height (px)<input className="field mt-1" type="number" min="1" max="12000" disabled={keepRatio} value={height} onChange={e => setHeight(Number(e.target.value))}/></label><label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={keepRatio} onChange={e => setKeepRatio(e.target.checked)}/> Maintain aspect ratio (recommended)</label></div><p className="mt-2 text-xs text-slate-500">Aspect ratio বন্ধ করলে Width ও Height দুটোই নিজের মতো সেট করতে পারবেন।</p></div>}
      <label className="block text-sm font-medium">Image quality: {quality}%<input className="mt-3 w-full accent-emerald-700" type="range" min="85" max="100" value={quality} onChange={e => setQuality(Number(e.target.value))}/><span className="mt-1 block text-xs text-slate-500">96% প্রস্তাবিত। Quality যত বেশি, file size-ও সাধারণত তত বেশি হবে।</span></label>
      <button className="btn w-full" disabled={!files.length || busy} onClick={() => void process()}>{busy ? "ছবি প্রসেস হচ্ছে…" : "ছবি প্রসেস করুন"}</button>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </div>
    {files[0] && originalUrl && <div className="grid gap-4 md:grid-cols-2" aria-label="Before and after image comparison">
      <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"><div className="mb-3 flex items-center justify-between gap-2"><b>Before · Original</b><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">BEFORE</span></div><img src={originalUrl} alt="Original image preview" className="h-56 w-full rounded-xl bg-slate-100 object-contain"/><p className="mt-3 text-sm font-semibold">{formatSize(files[0].size)}</p><p className="text-xs text-slate-500">Original file · অপরিবর্তিত</p></div>
      {result ? <div className="rounded-2xl border border-emerald-200 p-4 dark:border-emerald-900"><div className="mb-3 flex items-center justify-between gap-2"><b className="text-emerald-700 dark:text-emerald-300">After · Processed</b><span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">AFTER</span></div><img src={result.url} alt="Processed image preview" className="h-56 w-full rounded-xl bg-slate-100 object-contain"/><p className="mt-3 text-sm font-semibold">{formatSize(result.blob.size)} · {result.width} × {result.height}px</p><p className="text-xs text-slate-500">WebP · {files[0].size > result.blob.size ? ((1-result.blob.size/files[0].size)*100).toFixed(1)+"% smaller" : "size reduction হয়নি"}</p><button className="btn mt-3 inline-flex items-center gap-2" onClick={download}><Download size={16}/> Download WebP</button></div> : <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500 dark:border-slate-700"><div><RefreshCw className="mx-auto mb-2" size={22}/>প্রসেস করার পর এখানে output preview দেখা যাবে।</div></div>}
    </div>}
    <p className="text-xs text-slate-500">নোট: WebP compression-এ কিছু ক্ষেত্রে সামান্য quality difference হতে পারে। Original file কখনো overwrite হয় না; download করার আগে preview মিলিয়ে নিন।</p>
  </section>;
}
