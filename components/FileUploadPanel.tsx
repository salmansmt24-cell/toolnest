"use client";
import { useEffect, useState } from "react";
import { FileImage, FileText, X, UploadCloud, CheckCircle2 } from "lucide-react";

type Props = { files: File[]; onFilesChange: (files: File[]) => void; accept: string; multiple: boolean; imageMode: boolean; progress: number; status: string };
export default function FileUploadPanel({files,onFilesChange,accept,multiple,imageMode,progress,status}:Props) {
  const [previews,setPreviews] = useState<string[]>([]);
  useEffect(() => {
    const urls = files.filter(f=>f.type.startsWith("image/")).map(f=>URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  },[files]);
  const add = (incoming: FileList | null) => {
    if (!incoming) return;
    const picked = Array.from(incoming);
    onFilesChange(multiple ? [...files,...picked] : picked.slice(0,1));
  };
  return <div className="space-y-4">
    <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/60 px-5 py-8 text-center transition hover:border-blue-500 hover:bg-blue-50 dark:border-blue-900 dark:bg-blue-950/20" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files)}}>
      <UploadCloud className="mb-2 text-blue-600" size={30}/>
      <span className="font-semibold">{files.length ? "Add or replace files" : "Choose files or drop them here"}</span>
      <span className="mt-1 text-xs text-slate-500">Your files stay in this browser unless a tool says otherwise.</span>
      <input className="sr-only" type="file" accept={accept} multiple={multiple} onChange={e=>add(e.target.files)}/>
    </label>
    {files.length>0 && <div className="space-y-2">
      <div className="flex items-center justify-between"><b className="text-sm">Selected files ({files.length})</b><button type="button" className="text-xs font-semibold text-red-600" onClick={()=>onFilesChange([])}>Remove all</button></div>
      {files.map((file,i)=><div key={file.name+i} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        {previews[i] ? <img src={previews[i]} alt={file.name} className="h-16 w-16 rounded-lg object-cover bg-slate-100"/> : <span className="grid h-16 w-16 place-items-center rounded-lg bg-slate-100 text-slate-600"><FileText size={25}/></span>}
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{file.name}</p><p className="text-xs text-slate-500">{file.type || "Unknown type"} · {(file.size/1024).toFixed(1)} KB</p></div>
        <button type="button" aria-label={"Remove "+file.name} className="rounded-lg p-2 hover:bg-slate-100" onClick={()=>onFilesChange(files.filter((_,n)=>n!==i))}><X size={17}/></button>
      </div>)}
    </div>}
    {imageMode && previews.length>0 && <p className="text-xs text-slate-500">Image preview is shown above. Original files are not changed.</p>}
    {status && <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900" aria-live="polite">
      <div className="mb-2 flex items-center justify-between text-sm"><span className="font-semibold">{status}</span><span className="tabular-nums text-slate-500">{progress}%</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{width:progress+"%"}}/></div>
      {progress===100 && <p className="mt-2 flex items-center gap-1 text-xs text-green-700"><CheckCircle2 size={14}/> Processing finished</p>}
    </div>}
  </div>;
}