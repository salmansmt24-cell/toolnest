"use client";
import { useEffect, useState } from "react";
import FileUploadPanel from "./FileUploadPanel";

export default function ImageEditTools({ slug }: { slug: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [rotation, setRotation] = useState(90);
  const [cropWidth, setCropWidth] = useState(800);
  const [cropHeight, setCropHeight] = useState(600);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [resultName, setResultName] = useState("toolnest-image.png");

  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

  const process = async () => {
    setError(""); setResultUrl(""); setProgress(5); setStatus("ছবি পড়া হচ্ছে…");
    try {
      const file = files[0];
      if (!file) throw new Error("প্রথমে একটি ছবি নির্বাচন করুন।");
      const sourceUrl = URL.createObjectURL(file);
      const image = new Image();
      image.src = sourceUrl;
      try {
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error("ছবিটি খোলা যায়নি।"));
        });
      } catch (error) {
        URL.revokeObjectURL(sourceUrl);
        throw error;
      }
      setProgress(35); setStatus("ছবির মাত্রা প্রস্তুত হচ্ছে…");
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) { URL.revokeObjectURL(sourceUrl); throw new Error("এই ব্রাউজারে Canvas সমর্থিত নয়।"); }
      if (image.naturalWidth * image.naturalHeight > 40000000) { URL.revokeObjectURL(sourceUrl); throw new Error("ছবিটি অনেক বড়। ৪০ মেগাপিক্সেলের নিচে ছবি ব্যবহার করুন।"); }
      if (slug === "image-rotator") {
        canvas.width = rotation % 180 === 0 ? image.naturalWidth : image.naturalHeight;
        canvas.height = rotation % 180 === 0 ? image.naturalHeight : image.naturalWidth;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rotation * Math.PI / 180);
        ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
      } else {
        const width = Math.min(Math.max(1, cropWidth), image.naturalWidth);
        const height = Math.min(Math.max(1, cropHeight), image.naturalHeight);
        const left = Math.floor((image.naturalWidth - width) / 2);
        const top = Math.floor((image.naturalHeight - height) / 2);
        canvas.width = width; canvas.height = height;
        ctx.drawImage(image, left, top, width, height, 0, 0, width, height);
      }
      URL.revokeObjectURL(sourceUrl);
      setProgress(75); setStatus("নতুন ছবি তৈরি হচ্ছে…");
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("ছবি তৈরি করা যায়নি।")), "image/png"));
      const nextUrl = URL.createObjectURL(blob);
      setResultUrl(nextUrl);
      setResultName(slug + "-result.png");
      setProgress(100); setStatus("সম্পন্ন — নিচে ফলাফল দেখুন।");
    } catch (cause) {
      setProgress(0); setStatus("প্রসেসিং ব্যর্থ হয়েছে।");
      setError(cause instanceof Error ? cause.message : "ছবি প্রসেস করা যায়নি।");
    }
  };

  return <section className="panel space-y-5">
    <FileUploadPanel files={files} onFilesChange={(next) => { setFiles(next); setProgress(0); setStatus(""); setResultUrl(""); }} accept="image/jpeg,image/png,image/webp" multiple={false} imageMode progress={progress} status={status} />
    {slug === "image-rotator" ? <label className="block">কত ডিগ্রি ঘোরাবেন?<select className="field mt-1" value={rotation} onChange={(event) => setRotation(Number(event.target.value))}><option value={90}>৯০° ডানে</option><option value={180}>১৮০°</option><option value={270}>২৭০° ডানে</option></select></label> :
      <div className="grid grid-cols-2 gap-3"><label>Crop Width<input className="field mt-1" type="number" min="1" value={cropWidth} onChange={(event) => setCropWidth(Number(event.target.value))} /></label><label>Crop Height<input className="field mt-1" type="number" min="1" value={cropHeight} onChange={(event) => setCropHeight(Number(event.target.value))} /></label><p className="col-span-2 text-xs text-slate-500">ছবির মাঝখান থেকে নির্ধারিত প্রস্থ ও উচ্চতা অনুযায়ী Crop করা হবে।</p></div>}
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60" aria-live="polite"><p className="text-sm font-semibold">{status || "প্রসেস করার জন্য প্রস্তুত"}</p><p className="mt-1 text-xs text-slate-500">{resultUrl ? "ফলাফল Preview তৈরি হয়েছে। দেখে তারপর Download করুন।" : files.length ? "নির্বাচিত ছবির উপর উপরের সেটিংস প্রয়োগ হবে।" : "প্রথমে একটি ছবি নির্বাচন করুন; তারপর Crop বা Rotate সেটিংস বেছে নিন।"}</p></div><button className="btn" onClick={process} disabled={!files.length}>ছবি প্রসেস করুন</button>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
    {resultUrl && <div className="space-y-3 rounded-2xl border border-emerald-200 p-4 dark:border-emerald-900"><div><h3 className="font-semibold">ছবি সফলভাবে প্রসেস হয়েছে</h3><p className="text-xs text-slate-500">Download করার আগে Preview যাচাই করুন।</p></div><img src={resultUrl} alt="Processed result preview" className="max-h-96 w-full rounded-xl border object-contain" /><a className="btn inline-flex" href={resultUrl} download={resultName}>ছবি ডাউনলোড করুন</a></div>}
  </section>;
}
