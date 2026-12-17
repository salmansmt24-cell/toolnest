"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { FileText, Download, AlertCircle, CheckCircle2 } from "lucide-react";

const MAX_FILE = 20 * 1024 * 1024;
const PAGE = { width: 595.28, height: 841.89 };
const TEXT_EXTENSIONS = new Set(["txt","md","csv","json","html","htm","xml","css","js","ts","tsx","jsx","py","java","c","cpp","h","php","sql","log","yaml","yml","toml","ini","svg"]);

function extension(name: string) { return name.split(".").pop()?.toLowerCase() || ""; }
function safeText(value: string) { return value.replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "?"); }

export default function FileToPdf() {
  const [files,setFiles] = useState<File[]>([]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [done,setDone] = useState("");
  async function convert() {
    setBusy(true); setError(""); setDone("");
    try {
      if (!files.length) throw new Error("প্রথমে এক বা একাধিক ফাইল নির্বাচন করুন।");
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      for (const file of files) {
        if (file.size > MAX_FILE) throw new Error(file.name + ": ফাইল ২০ MB-এর বেশি।");
        const ext = extension(file.name);
        if (file.type === "application/pdf" || ext === "pdf") {
          const source = await PDFDocument.load(await file.arrayBuffer());
          const pages = await pdf.copyPages(source,source.getPageIndices());
          pages.forEach(page=>pdf.addPage(page));
          continue;
        }
        if (file.type.startsWith("image/") || ["svg","bmp","gif"].includes(ext)) {
          let bitmap: ImageBitmap | null = null;
          try { bitmap = await createImageBitmap(file); }
          catch { throw new Error(file.name + ": ছবিটি browser-এ decode করা যাচ্ছে না।"); }
          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width; canvas.height = bitmap.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) { bitmap.close(); throw new Error("Image canvas তৈরি করা যায়নি।"); }
          ctx.fillStyle = "#ffffff"; ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(bitmap,0,0); bitmap.close();
          const jpg = await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("ছবি রূপান্তর করা যায়নি।")),"image/jpeg",0.92));
          const embedded = await pdf.embedJpg(await jpg.arrayBuffer());
          const page = pdf.addPage([PAGE.width,PAGE.height]);
          const margin = 28;
          const scale = Math.min((PAGE.width-margin*2)/embedded.width,(PAGE.height-margin*2)/embedded.height);
          const w=embedded.width*scale,h=embedded.height*scale;
          page.drawImage(embedded,{x:(PAGE.width-w)/2,y:(PAGE.height-h)/2,width:w,height:h});
          continue;
        }
        if (TEXT_EXTENSIONS.has(ext) || file.type.startsWith("text/") || file.type==="application/json") {
          let content = await file.text();
          if (ext === "html" || ext === "htm") content = content.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<\/(p|div|h[1-6]|li|tr|br|section|article)>/gi,"\n").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");
          const lines: string[] = [];
          for (const raw of content.replace(/\r/g,"").split("\n")) {
            let line = safeText(raw);
            while (line.length > 92) { lines.push(line.slice(0,92)); line=line.slice(92); }
            lines.push(line);
          }
          let page = pdf.addPage([PAGE.width,PAGE.height]);
          let y = PAGE.height-46;
          page.drawText(safeText(file.name).slice(0,90),{x:40,y,size:13,font:bold,color:rgb(0.08,0.22,0.18)});
          y-=28;
          for (const line of lines) {
            if (y < 42) { page=pdf.addPage([PAGE.width,PAGE.height]); y=PAGE.height-42; }
            page.drawText(line.slice(0,110),{x:40,y,size:9,font,color:rgb(0.12,0.15,0.18),maxWidth:PAGE.width-80});
            y-=13;
          }
          continue;
        }
        throw new Error(file.name + ": এই ফরম্যাটটি এখনো সমর্থিত নয়। Images, PDF ও text/code ফাইল ব্যবহার করুন।");
      }
      const bytes = await pdf.save();
      const blob = new Blob([new Uint8Array(bytes)],{type:"application/pdf"});
      const href=URL.createObjectURL(blob); const a=document.createElement("a");
      a.href=href; a.download="toolnest-converted.pdf"; a.click();
      window.setTimeout(()=>URL.revokeObjectURL(href),2000);
      setDone(files.length+"টি ফাইল PDF-এ রূপান্তর হয়েছে।");
    } catch (cause) { setError(cause instanceof Error?cause.message:"PDF তৈরি করা যায়নি।"); }
    finally { setBusy(false); }
  }
  return <section className="panel space-y-5">
    <div><h2 className="text-lg font-bold">Convert files to PDF</h2><p className="mt-1 text-sm text-slate-500">একাধিক ফাইল একসঙ্গে দিয়ে একটি PDF বানান। ফাইলগুলো আপনার browser-এই process হবে; server-এ upload হয় না।</p></div>
    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/20">
      <FileText size={30}/><span className="font-semibold">ফাইল নির্বাচন করুন</span><span className="text-xs text-slate-500">PDF, images, TXT, MD, CSV, JSON, HTML, XML, CSS, JS, TS, Python, SQL, SVG · সর্বোচ্চ ২০ MB প্রতি ফাইল</span>
      <input className="sr-only" type="file" multiple accept=".pdf,image/*,.txt,.md,.csv,.json,.html,.htm,.xml,.css,.js,.ts,.tsx,.jsx,.py,.java,.c,.cpp,.h,.php,.sql,.log,.yaml,.yml,.toml,.ini,.svg" onChange={e=>{setFiles(Array.from(e.target.files||[]));setError("");setDone("");e.currentTarget.value="";}}/>
    </label>
    {files.length>0&&<div className="space-y-2"><div className="flex items-center justify-between"><b className="text-sm">নির্বাচিত ফাইল ({files.length})</b><button className="text-xs text-red-600" onClick={()=>setFiles([])}>সব সরান</button></div>{files.map((file,i)=><div key={file.name+i} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm"><span className="min-w-0 truncate">{file.name}</span><span className="shrink-0 text-xs text-slate-500">{(file.size/1024).toFixed(0)} KB</span></div>)}</div>}
    <button className="btn inline-flex items-center gap-2" disabled={busy||!files.length} onClick={()=>void convert()}>{busy?"PDF তৈরি হচ্ছে…":<><Download size={17}/> Convert & Download PDF</>}</button>
    {error&&<p role="alert" className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300"><AlertCircle size={18}/>{error}</p>}
    {done&&<p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200"><CheckCircle2 size={18}/>{done}</p>}
    <p className="text-xs leading-5 text-slate-500">Note: DOC/DOCX, XLS/XLSX, PPT/PPTX এবং কিছু proprietary formats এখনো supported নয়। এই tool মূলত PDF, image ও text/code file convert করে; complex page layout বা spreadsheet formatting হুবহু ধরে রাখার নিশ্চয়তা নেই।</p>
  </section>;
}
