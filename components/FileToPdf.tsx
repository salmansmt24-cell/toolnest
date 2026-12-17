"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import JSZip from "jszip";
import * as XLSX from "xlsx";
import { FileText, Download, AlertCircle, CheckCircle2 } from "lucide-react";

const MAX_FILE = 20 * 1024 * 1024;
const PAGE = { width: 595.28, height: 841.89 };
const TEXT_EXTENSIONS = new Set(["txt","md","csv","json","html","htm","xml","css","js","ts","tsx","jsx","py","java","c","cpp","h","php","sql","log","yaml","yml","toml","ini","svg","rtf"]);
const ACCEPT = ".pdf,.docx,.xlsx,.pptx,image/*,.txt,.md,.csv,.json,.html,.htm,.xml,.css,.js,.ts,.tsx,.jsx,.py,.java,.c,.cpp,.h,.php,.sql,.log,.yaml,.yml,.toml,.ini,.svg,.rtf";

function extension(name: string) { return name.split(".").pop()?.toLowerCase() || ""; }
function safeText(value: string) { return value.replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "?"); }
function xmlText(xml: string, tag: string, ns: string) {
  const doc = new DOMParser().parseFromString(xml,"application/xml");
  return Array.from(doc.getElementsByTagNameNS(ns,tag)).map(node=>node.textContent||"").join("");
}
async function officeText(file: File, ext: string): Promise<string> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  if (ext === "docx") {
    const xml = await zip.file("word/document.xml")?.async("text");
    if (!xml) throw new Error("DOCX document content was not found.");
    const doc = new DOMParser().parseFromString(xml,"application/xml");
    return Array.from(doc.getElementsByTagName("w:p")).map(p=>Array.from(p.getElementsByTagName("w:t")).map(t=>t.textContent||"").join("")).join("\n");
  }
  if (ext === "pptx") {
    const slides = Object.keys(zip.files).filter(name=>/^ppt\/slides\/slide\d+\.xml$/.test(name)).sort((a,b)=>Number(a.match(/slide(\d+)/)?.[1])-Number(b.match(/slide(\d+)/)?.[1]));
    if (!slides.length) throw new Error("No slides found in this PPTX file.");
    const chunks: string[] = [];
    for (let i=0;i<slides.length;i++) {
      const xml = await zip.file(slides[i])!.async("text");
      const doc = new DOMParser().parseFromString(xml,"application/xml");
      const paragraphs = Array.from(doc.getElementsByTagName("a:p")).map(p=>Array.from(p.getElementsByTagName("a:t")).map(t=>t.textContent||"").join(""));
      chunks.push("SLIDE "+(i+1)+"\n"+paragraphs.join("\n"));
    }
    return chunks.join("\n\n");
  }
  throw new Error("Unsupported Office document.");
}
function wrapText(value: string, max = 88) {
  const output: string[] = [];
  for (const raw of value.replace(/\r/g,"").split("\n")) {
    let line = safeText(raw);
    if (!line) { output.push(""); continue; }
    while (line.length > max) { output.push(line.slice(0,max)); line=line.slice(max); }
    output.push(line);
  }
  return output;
}
function addTextPages(pdf: PDFDocument, title: string, content: string, font: typeof StandardFonts.Helvetica extends never ? never : any, bold: any) {
  const lines = wrapText(content);
  let page = pdf.addPage([PAGE.width,PAGE.height]);
  let y = PAGE.height-46;
  page.drawText(safeText(title).slice(0,90),{x:40,y,size:13,font:bold,color:rgb(0.08,0.22,0.18)});
  y-=28;
  for (const line of lines) {
    if (y < 42) { page=pdf.addPage([PAGE.width,PAGE.height]); y=PAGE.height-42; }
    if (line) page.drawText(line,{x:40,y,size:9,font,color:rgb(0.12,0.15,0.18),maxWidth:PAGE.width-80});
    y-=13;
  }
}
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
        if (ext === "pdf" || file.type === "application/pdf") {
          const source = await PDFDocument.load(await file.arrayBuffer());
          (await pdf.copyPages(source,source.getPageIndices())).forEach(page=>pdf.addPage(page));
          continue;
        }
        if (["docx","pptx"].includes(ext)) {
          addTextPages(pdf,file.name,await officeText(file,ext),font,bold);
          continue;
        }
        if (ext === "xlsx") {
          const workbook = XLSX.read(await file.arrayBuffer(),{type:"array"});
          const content = workbook.SheetNames.map(name=>"SHEET: "+name+"\n"+XLSX.utils.sheet_to_csv(workbook.Sheets[name],{blankrows:false})).join("\n\n");
          addTextPages(pdf,file.name,content,font,bold);
          continue;
        }
        if (file.type.startsWith("image/") || ["svg","bmp","gif"].includes(ext)) {
          let bitmap: ImageBitmap;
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
          addTextPages(pdf,file.name,content,font,bold);
          continue;
        }
        throw new Error(file.name + ": Unsupported format. Use PDF, DOCX, XLSX, PPTX, images, or text/code files.");
      }
      if (!pdf.getPageCount()) throw new Error("The selected files did not contain printable content.");
      const bytes = await pdf.save();
      const blob = new Blob([new Uint8Array(bytes)],{type:"application/pdf"});
      const href=URL.createObjectURL(blob); const a=document.createElement("a");
      a.href=href; a.download="toolnest-converted.pdf"; a.click();
      window.setTimeout(()=>URL.revokeObjectURL(href),2000);
      setDone(files.length+"টি ফাইল PDF-এ রূপান্তর হয়েছে। Office ফাইলের text/content নেওয়া হয়েছে; original layout, charts ও images পুরোপুরি নাও থাকতে পারে।");
    } catch (cause) { setError(cause instanceof Error?cause.message:"PDF তৈরি করা যায়নি।"); }
    finally { setBusy(false); }
  }
  return <section className="panel space-y-5">
    <div><h2 className="text-lg font-bold">Convert files to PDF</h2><p className="mt-1 text-sm text-slate-500">একাধিক ফাইল একসঙ্গে দিয়ে একটি PDF বানান। ফাইলগুলো আপনার browser-এই process হবে; server-এ upload হয় না।</p></div>
    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/20">
      <FileText size={30}/><span className="font-semibold">ফাইল নির্বাচন করুন</span><span className="text-xs text-slate-500">PDF, DOCX, XLSX, PPTX, images, TXT, CSV, JSON, HTML, XML, CSS, JS, Python, SQL, SVG · সর্বোচ্চ ২০ MB প্রতি ফাইল</span>
      <input className="sr-only" type="file" multiple accept={ACCEPT} onChange={e=>{setFiles(Array.from(e.target.files||[]));setError("");setDone("");e.currentTarget.value="";}}/>
    </label>
    {files.length>0&&<div className="space-y-2"><div className="flex items-center justify-between"><b className="text-sm">নির্বাচিত ফাইল ({files.length})</b><button className="text-xs text-red-600" onClick={()=>setFiles([])}>সব সরান</button></div>{files.map((file,i)=><div key={file.name+i} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm"><span className="min-w-0 truncate">{file.name}</span><span className="shrink-0 text-xs text-slate-500">{(file.size/1024).toFixed(0)} KB</span></div>)}</div>}
    <button className="btn inline-flex items-center gap-2" disabled={busy||!files.length} onClick={()=>void convert()}>{busy?"PDF তৈরি হচ্ছে…":<><Download size={17}/> Convert & Download PDF</>}</button>
    {error&&<p role="alert" className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300"><AlertCircle size={18}/>{error}</p>}
    {done&&<p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200"><CheckCircle2 size={18}/>{done}</p>}
    <p className="text-xs leading-5 text-slate-500">DOCX, XLSX ও PPTX থেকে text/content নেওয়া হয়; original page design, spreadsheet formatting, charts, images বা slide layouts হুবহু নাও থাকতে পারে। পুরোনো DOC/XLS/PPT ফরম্যাট সমর্থিত নয়। PDF, images ও text/code files-ও supported।</p>
  </section>;
}
