"use client";
import {useRef,useState} from "react";
import {AlertTriangle,CheckCircle2,FileArchive,FileSearch,LoaderCircle,ShieldAlert,ShieldCheck,UploadCloud} from "lucide-react";
type ScanResult={status:"clean"|"infected";message?:string;threats?:string[];engine?:string;scannedAt?:string};
const MAX_BYTES=100*1024*1024;
const scannerUrl=process.env.NEXT_PUBLIC_CLAMAV_SCANNER_URL;
const scannerUrl=process.env.NEXT_PUBLIC_CLAMAV_SCANNER_URL;
export default function FileVirusScanner(){
 const input=useRef<HTMLInputElement>(null);
 const [file,setFile]=useState<File|null>(null);
 const [busy,setBusy]=useState(false);
 const [result,setResult]=useState<ScanResult|null>(null);
 const [error,setError]=useState("");
 async function scan(){
  if(!file)return;
  setError("");setResult(null);
  if(file.size>MAX_BYTES){setError("File exceeds the 100 MB upload limit.");return;}
  setBusy(true);
  try{
   if(!scannerUrl)throw new Error("ClamAV scanner host is not deployed or configured yet.");
   const tokenResponse=await fetch("/api/file-scan-token",{method:"POST",cache:"no-store"});
   const tokenData=await tokenResponse.json();
   if(!tokenResponse.ok||!tokenData.token)throw new Error(tokenData.message||"Could not authorize scanner upload.");
   const response=await fetch(scannerUrl.replace(/\/$/,"")+"/scan",{method:"POST",headers:{"Content-Type":"application/octet-stream","Authorization":"Bearer "+tokenData.token,"X-File-Name":encodeURIComponent(file.name)},body:file});
   const data=await response.json();
   if(!response.ok)throw new Error(data.message||"Scanner could not complete the scan.");
   if(data.status!=="clean"&&data.status!=="infected")throw new Error("Unrecognized scanner result.");
   setResult(data as ScanResult);
  }catch(e){setError(e instanceof Error?e.message:"Scan failed.");}
  finally{setBusy(false);}
 }
 return <main className="min-h-[70vh] bg-[#faf9ff] px-5 py-12 dark:bg-[#100e1b] md:py-16"><div className="mx-auto max-w-4xl">
  <div className="text-center"><span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-violet-800 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-200"><ShieldCheck size={15}/> ToolNest Security</span><h1 className="mt-5 text-4xl font-black tracking-[-.045em] text-slate-950 dark:text-white md:text-5xl">File Virus Scanner</h1><p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">Check files and archives for known malware using ClamAV. A clean result means no known threat was detected—not a guarantee that a file is completely safe.</p></div>
  <section className="mt-9 rounded-3xl border border-violet-100 bg-white p-5 shadow-[0_18px_55px_-35px_rgba(75,35,160,.28)] dark:border-violet-950 dark:bg-[#191529]"><input ref={input} type="file" className="hidden" onChange={e=>{setFile(e.target.files?.[0]||null);setResult(null);setError("");}}/>
   <button type="button" onClick={()=>input.current?.click()} className="flex min-h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/60 px-5 text-center transition hover:border-violet-400 dark:border-violet-900 dark:bg-violet-950/20"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-violet-700 shadow-sm dark:bg-[#28213d] dark:text-violet-200">{file?.name.toLowerCase().match(/\.(zip|rar|7z|tar|gz)$/)?<FileArchive size={27}/>:<UploadCloud size={27}/>}</span><b className="mt-4 max-w-full break-all text-base font-extrabold text-slate-900 dark:text-white">{file?file.name:"Choose a file to scan"}</b><span className="mt-2 text-xs text-slate-500 dark:text-slate-400">{file?(file.size/1024/1024).toFixed(2)+" MB · Click to change file":"ZIP, RAR, 7Z, PDF, Office files, images, executables and other file types · Up to 100 MB"}</span></button>
   <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row"><p className="text-xs leading-5 text-slate-500 dark:text-slate-400">Selected files are uploaded to the configured ClamAV scanner.</p><button type="button" disabled={!file||busy} onClick={scan} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5426c8] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#3f18a7] disabled:opacity-50 sm:w-auto">{busy?<><LoaderCircle size={17} className="animate-spin"/> Scanning…</>:<><FileSearch size={17}/> Scan file</>}</button></div>
  </section>
  {error&&<div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"><AlertTriangle size={19}/><span>{error}</span></div>}
  {result&&<section aria-live="polite" className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#191529]"><div className="flex items-center gap-3">{result.status==="clean"?<CheckCircle2 className="text-emerald-600" size={25}/>:<ShieldAlert className="text-rose-600" size={25}/>}<div><h2 className="font-extrabold text-slate-900 dark:text-white">{result.status==="clean"?"No known threat detected":"Threat detected"}</h2><p className="text-xs text-slate-500 dark:text-slate-400">{result.engine||"ClamAV"}{result.scannedAt?" · "+new Date(result.scannedAt).toLocaleString():""}</p></div></div>{result.threats?.length?<ul className="mt-4 list-disc pl-5 text-sm text-rose-700">{result.threats.map((t,i)=><li key={i}>{t}</li>)}</ul>:null}{result.message?<p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{result.message}</p>:null}</section>}
  <div className="mt-8 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-violet-100 bg-white p-5 dark:border-violet-950 dark:bg-[#191529]"><b className="text-sm text-slate-900 dark:text-white">Archive support</b><p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">Archive recursion and RAR variants depend on ClamAV build and scan limits. Encrypted archives may not be inspectable.</p></div><div className="rounded-2xl border border-violet-100 bg-white p-5 dark:border-violet-950 dark:bg-[#191529]"><b className="text-sm text-slate-900 dark:text-white">Safety note</b><p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">Do not open suspicious files even after a clean scan. New or unsupported threats can evade signature-based detection.</p></div></div>
 </div></main>;
}
