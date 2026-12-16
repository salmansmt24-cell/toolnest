"use client";

import { useState } from "react";
 
export default function ExtraTools({ slug }: { slug: string }) {
  const [value,setValue]=useState("https://toolnest-black.vercel.app");
  const [qr,setQr]=useState("");
  const [scan,setScan]=useState("");
  const [error,setError]=useState("");
  const [amount,setAmount]=useState("1");
  const [from,setFrom]=useState("USD");
  const [to,setTo]=useState("BDT");
  const [result,setResult]=useState("");
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("ইনপুট দিন বা ফাইল নির্বাচন করুন।");

  async function generate() {
    setBusy(true);setError("");setQr("");setStatus("QR Code তৈরি করা হচ্ছে…");
    try {
      if(!value.trim()) throw new Error("QR Code-এর জন্য Text বা URL লিখুন।");
      const QRCode = (await import("qrcode")).default;
      setQr(await QRCode.toDataURL(value.trim(),{width:360,margin:2,errorCorrectionLevel:"M"}));setStatus("সফল হয়েছে — QR Code Preview প্রস্তুত।");
    } catch(e) { setError(e instanceof Error?e.message:"QR Code তৈরি করা যায়নি।");setStatus("QR Code তৈরি হয়নি — ইনপুট যাচাই করে আবার চেষ্টা করুন।"); } finally { setBusy(false); }
  }

  async function scanFile(file?: File) {
    setError("");setScan("");
    if(!file)return;
    setBusy(true);setStatus("ছবি পড়া হচ্ছে এবং QR Code খোঁজা হচ্ছে…");
    try {
      if(file.size>15*1024*1024) throw new Error("ছবির সাইজ ১৫ MB-এর মধ্যে রাখুন।");
      let source:CanvasImageSource;let imageWidth=0;let imageHeight=0;let cleanup=()=>{};
      if(typeof createImageBitmap==="function"){const bitmap=await createImageBitmap(file);source=bitmap;imageWidth=bitmap.width;imageHeight=bitmap.height;cleanup=()=>bitmap.close();}
      else{const objectUrl=URL.createObjectURL(file);const image=new Image();image.src=objectUrl;await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("ছবিটি খোলা যায়নি।"));});source=image;imageWidth=image.naturalWidth;imageHeight=image.naturalHeight;cleanup=()=>URL.revokeObjectURL(objectUrl);}
      const canvas=document.createElement("canvas");canvas.width=imageWidth;canvas.height=imageHeight;
      const ctx=canvas.getContext("2d");if(!ctx){cleanup();throw new Error("ছবি পড়া যায়নি।");}
      ctx.drawImage(source,0,0);cleanup();
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
      const jsQR = (await import("jsqr")).default;
      const code=jsQR(pixels.data,pixels.width,pixels.height);
      setScan(code?.data||"এই ছবিতে QR Code শনাক্ত করা যায়নি।");setStatus(code?"সফল — QR Code থেকে তথ্য পাওয়া গেছে।":"স্ক্যান শেষ — ছবিতে QR Code পাওয়া যায়নি।");
    } catch(e) { setError(e instanceof Error?e.message:"QR Scan করা যায়নি।");setStatus("স্ক্যান সম্পন্ন হয়নি — অন্য ছবি দিয়ে চেষ্টা করুন।"); } finally { setBusy(false); }
  }

  async function convert() {
    setBusy(true);setError("");setResult("");setStatus("সর্বশেষ reference exchange rate আনা হচ্ছে…");
    try {
      const n=Number(amount);if(!Number.isFinite(n)||n<0)throw new Error("সঠিক পরিমাণ লিখুন।");
      const url="https://api.frankfurter.app/latest?amount="+encodeURIComponent(String(n))+"&from="+encodeURIComponent(from)+"&to="+encodeURIComponent(to);
      const response=await fetch(url);if(!response.ok)throw new Error("Exchange Rate পাওয়া যায়নি। পরে আবার চেষ্টা করুন।");
      const data=await response.json();const rate=data.rates?.[to];
      if(typeof rate!=="number")throw new Error("এই Currency Pair সমর্থিত নয়।");
      setResult(n+" "+from+" = "+rate.toLocaleString(undefined,{maximumFractionDigits:6})+" "+to+"\nRate date: "+data.date+"\nSource: Frankfurter reference rates");setStatus("Conversion complete — result is ready.");
    } catch(e) { setError(e instanceof Error?e.message:"Currency Convert করা যায়নি।");setStatus("Conversion হয়নি — তথ্য বা connection যাচাই করে আবার চেষ্টা করুন।"); }
    finally { setBusy(false); }
  }

  return <section className="panel space-y-5" aria-label="Tool workspace">
    {slug==="qr-code-generator"&&<><label className="block font-semibold">Text অথবা URL<input className="field mt-2" value={value} onChange={e=>{setValue(e.target.value);setQr("");}} placeholder="https://example.com"/></label><button className="btn" disabled={busy} onClick={()=>void generate()}>{busy?"QR তৈরি হচ্ছে…":"QR Code তৈরি করো"}</button>{qr&&<div className="flex flex-col items-center gap-3 border rounded-xl p-4"><img src={qr} alt="Generated QR Code" className="w-64 h-64"/><a className="btn-secondary" href={qr} download="toolnest-qr.png">QR Code Download</a></div>}</>}
    {slug==="qr-code-scanner"&&<><label className="block font-semibold">QR Code থাকা ছবি নির্বাচন করুন<input className="field mt-2" type="file" accept="image/*" capture="environment" onChange={e=>{void scanFile(e.target.files?.[0]);e.currentTarget.value="";}}/></label><p className="text-xs text-slate-500">ছবিটি আপনার ব্রাউজারেই স্ক্যান হবে। iPhone বা Android-এ Camera দিয়ে ছবি তুলেও Scan করতে পারবেন; চাইলে Photo Library থেকেও ছবি নির্বাচন করুন।</p>{scan&&<div className="space-y-2"><b>Scan Result</b><pre className="rounded-xl bg-slate-100 p-4 text-sm whitespace-pre-wrap break-all">{scan}</pre><button className="btn-secondary text-sm" onClick={()=>void navigator.clipboard.writeText(scan)}>কপি</button></div>}</>}
    {slug==="currency-converter"&&<><label className="block font-semibold">পরিমাণ<input className="field mt-2" type="number" min="0" step="any" value={amount} onChange={e=>setAmount(e.target.value)}/></label><div className="grid grid-cols-2 gap-3"><label>যে Currency থেকে<select className="field mt-1" value={from} onChange={e=>setFrom(e.target.value)}>{["USD","BDT","EUR","GBP","INR","JPY","CAD","AUD","SGD","SAR","AED"].map(v=><option key={v}>{v}</option>)}</select></label><label>যে Currency-তে<select className="field mt-1" value={to} onChange={e=>setTo(e.target.value)}>{["BDT","USD","EUR","GBP","INR","JPY","CAD","AUD","SGD","SAR","AED"].map(v=><option key={v}>{v}</option>)}</select></label></div><p className="text-xs text-slate-500">Frankfurter reference exchange rate ব্যবহার করা হয়; এটি ব্যাংক বা মানি-এক্সচেঞ্জের live cash rate নয়।</p><button className="btn" disabled={busy} onClick={()=>void convert()}>{busy?"Rate খোঁজা হচ্ছে...":"Currency Convert করো"}</button>{result&&<div className="rounded-xl bg-slate-100 p-4"><pre className="whitespace-pre-wrap text-sm">{result}</pre><button className="btn-secondary mt-3 text-sm" onClick={()=>void navigator.clipboard.writeText(result)}>কপি</button></div>}</>}
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60" aria-live="polite"><p className="text-sm font-semibold">{status}</p><p className="mt-1 text-xs text-slate-500">{busy?"অনুগ্রহ করে অপেক্ষা করুন; কাজ শেষ হলে ফলাফল এখানে দেখানো হবে।":result||qr||scan?"ফলাফল প্রস্তুত — Preview বা Copy ব্যবহার করুন।":"আপনার কাজের অবস্থা এখানে দেখানো হবে।"}</p></div>{error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
  </section>;
}
