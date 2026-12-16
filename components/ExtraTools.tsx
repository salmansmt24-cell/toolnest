"use client";

import { useState } from "react";
import QRCode from "qrcode";
import jsQR from "jsqr";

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

  async function generate() {
    setError("");setQr("");
    try {
      if(!value.trim()) throw new Error("QR Code-এর জন্য Text বা URL লিখুন।");
      setQr(await QRCode.toDataURL(value.trim(),{width:360,margin:2,errorCorrectionLevel:"M"}));
    } catch(e) { setError(e instanceof Error?e.message:"QR Code তৈরি করা যায়নি।"); }
  }

  async function scanFile(file?: File) {
    setError("");setScan("");
    if(!file)return;
    try {
      if(file.size>15*1024*1024) throw new Error("ছবির সাইজ ১৫ MB-এর মধ্যে রাখুন।");
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;
      const ctx=canvas.getContext("2d");if(!ctx)throw new Error("ছবি পড়া যায়নি।");
      ctx.drawImage(bitmap,0,0);bitmap.close();
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
      const code=jsQR(pixels.data,pixels.width,pixels.height);
      setScan(code?.data||"এই ছবিতে QR Code শনাক্ত করা যায়নি।");
    } catch(e) { setError(e instanceof Error?e.message:"QR Scan করা যায়নি।"); }
  }

  async function convert() {
    setBusy(true);setError("");setResult("");
    try {
      const n=Number(amount);if(!Number.isFinite(n)||n<0)throw new Error("সঠিক পরিমাণ লিখুন।");
      const url="https://api.frankfurter.app/latest?amount="+encodeURIComponent(String(n))+"&from="+encodeURIComponent(from)+"&to="+encodeURIComponent(to);
      const response=await fetch(url);if(!response.ok)throw new Error("Exchange Rate পাওয়া যায়নি। পরে আবার চেষ্টা করুন।");
      const data=await response.json();const rate=data.rates?.[to];
      if(typeof rate!=="number")throw new Error("এই Currency Pair সমর্থিত নয়।");
      setResult(n+" "+from+" = "+rate.toLocaleString(undefined,{maximumFractionDigits:6})+" "+to+"\nRate date: "+data.date+"\nSource: Frankfurter reference rates");
    } catch(e) { setError(e instanceof Error?e.message:"Currency Convert করা যায়নি।"); }
    finally { setBusy(false); }
  }

  return <section className="panel space-y-5" aria-label="Tool workspace">
    {slug==="qr-code-generator"&&<><label className="block font-semibold">Text অথবা URL<input className="field mt-2" value={value} onChange={e=>{setValue(e.target.value);setQr("");}} placeholder="https://example.com"/></label><button className="btn" onClick={()=>void generate()}>QR Code তৈরি করো</button>{qr&&<div className="flex flex-col items-center gap-3 border rounded-xl p-4"><img src={qr} alt="Generated QR Code" className="w-64 h-64"/><a className="btn-secondary" href={qr} download="toolnest-qr.png">QR Code Download</a></div>}</>}
    {slug==="qr-code-scanner"&&<><label className="block font-semibold">QR Code থাকা ছবি নির্বাচন করুন<input className="field mt-2" type="file" accept="image/*" onChange={e=>void scanFile(e.target.files?.[0])}/></label><p className="text-xs text-slate-500">ছবিটি আপনার ব্রাউজারেই স্ক্যান হবে। এই সংস্করণে Camera Scan নেই।</p>{scan&&<div className="space-y-2"><b>Scan Result</b><pre className="rounded-xl bg-slate-100 p-4 text-sm whitespace-pre-wrap break-all">{scan}</pre><button className="btn-secondary text-sm" onClick={()=>void navigator.clipboard.writeText(scan)}>কপি</button></div>}</>}
    {slug==="currency-converter"&&<><label className="block font-semibold">পরিমাণ<input className="field mt-2" type="number" min="0" step="any" value={amount} onChange={e=>setAmount(e.target.value)}/></label><div className="grid grid-cols-2 gap-3"><label>যে Currency থেকে<select className="field mt-1" value={from} onChange={e=>setFrom(e.target.value)}>{["USD","BDT","EUR","GBP","INR","JPY","CAD","AUD","SGD","SAR","AED"].map(v=><option key={v}>{v}</option>)}</select></label><label>যে Currency-তে<select className="field mt-1" value={to} onChange={e=>setTo(e.target.value)}>{["BDT","USD","EUR","GBP","INR","JPY","CAD","AUD","SGD","SAR","AED"].map(v=><option key={v}>{v}</option>)}</select></label></div><p className="text-xs text-slate-500">Frankfurter reference exchange rate ব্যবহার করা হয়; এটি ব্যাংক বা মানি-এক্সচেঞ্জের live cash rate নয়।</p><button className="btn" disabled={busy} onClick={()=>void convert()}>{busy?"Rate খোঁজা হচ্ছে...":"Currency Convert করো"}</button>{result&&<div className="rounded-xl bg-slate-100 p-4"><pre className="whitespace-pre-wrap text-sm">{result}</pre><button className="btn-secondary mt-3 text-sm" onClick={()=>void navigator.clipboard.writeText(result)}>কপি</button></div>}</>}
    {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
  </section>;
}
