"use client";

import { useEffect, useMemo, useState } from "react";
import { FileText, X, UploadCloud, CheckCircle2, AlertCircle } from "lucide-react";

type Props = {
  files: File[];
  onFilesChange: (files: File[]) => void;
  accept: string;
  multiple: boolean;
  imageMode: boolean;
  progress: number;
  status: string;
};

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export default function FileUploadPanel({
  files, onFilesChange, accept, multiple, imageMode, progress, status,
}: Props) {
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [validationError, setValidationError] = useState("");

  const previewKey = (file: File, index: number) =>
    [file.name, file.size, file.lastModified, index].join(":");

  useEffect(() => {
    const next: Record<string, string> = {};
    files.forEach((file, index) => {
      if (file.type.startsWith("image/")) next[previewKey(file, index)] = URL.createObjectURL(file);
    });
    setPreviews(next);
    return () => Object.values(next).forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const acceptedTypes = useMemo(
    () => accept.split(",").map((type) => type.trim().toLowerCase()).filter(Boolean),
    [accept],
  );

  const add = (incoming: FileList | File[] | null) => {
    if (!incoming) return;
    setValidationError("");
    const picked = Array.from(incoming);
    const valid: File[] = [];

    for (const file of picked) {
      if (file.size > MAX_FILE_SIZE) {
        setValidationError(`${file.name}: ফাইলের সাইজ ২৫ MB-এর বেশি।`);
        continue;
      }
      const typeMatches = acceptedTypes.length === 0 || acceptedTypes.some((rule) => {
        if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
        if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
        return file.type.toLowerCase() === rule;
      });
      if (!typeMatches) {
        setValidationError(`${file.name}: এই টুলে এই ফাইল ফরম্যাট সমর্থিত নয়।`);
        continue;
      }
      valid.push(file);
    }

    const next = multiple ? [...files, ...valid] : valid.slice(0, 1);
    const unique = next.filter((file, index, all) =>
      all.findIndex((other) =>
        other.name === file.name && other.size === file.size && other.lastModified === file.lastModified
      ) === index
    );
    if (unique.length > 20) {
      setValidationError("একসঙ্গে সর্বোচ্চ ২০টি ফাইল নির্বাচন করুন।");
      return;
    }
    const totalSize = unique.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > 100 * 1024 * 1024) {
      setValidationError("একসঙ্গে নির্বাচিত ফাইলগুলোর মোট সাইজ ১০০ MB-এর মধ্যে রাখুন।");
      return;
    }
    onFilesChange(unique);
  };

  return (
    <div className="space-y-4">
      <label
        className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 px-5 py-8 text-center transition hover:border-emerald-500 hover:bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/20"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); add(event.dataTransfer.files); }}
      >
        <UploadCloud className="mb-2 text-emerald-700 dark:text-emerald-300" size={30} />
        <span className="font-semibold">{files.length ? "আরও ফাইল যোগ করুন" : "ফাইল নির্বাচন করুন অথবা এখানে টেনে আনুন"}</span>
        <span className="mt-1 text-xs text-slate-500">সমর্থিত: {accept.replaceAll("image/","").replaceAll("application/","").replaceAll(","," / ")} · সর্বোচ্চ ২৫ MB প্রতি ফাইল</span>
        <input
          className="sr-only"
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(event) => { add(event.target.files); event.currentTarget.value = ""; }}
        />
      </label>

      {validationError && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />{validationError}
        </p>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div><b className="text-sm">আপনার নির্বাচিত ফাইল ({files.length})</b><p className="text-xs text-slate-500">এগুলোই পরবর্তী ধাপে প্রসেস করা হবে।</p></div>
            <button type="button" className="text-xs font-semibold text-red-600" onClick={() => { onFilesChange([]); setValidationError(""); }}>
              সব সরান
            </button>
          </div>
          {files.map((file, index) => {
            const preview = previews[previewKey(file, index)];
            return (
              <div key={previewKey(file, index)} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                {preview ? (
                  <img src={preview} alt={file.name} className="h-16 w-16 rounded-lg bg-slate-100 object-cover" />
                ) : (
                  <span className="grid h-16 w-16 place-items-center rounded-lg bg-slate-100 text-slate-600"><FileText size={25} /></span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{file.name}</p>
                  <p className="text-xs text-slate-500">{file.type || "অজানা ফরম্যাট"} · {(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button type="button" aria-label={`Remove ${file.name}`} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => onFilesChange(files.filter((_, itemIndex) => itemIndex !== index))}>
                  <X size={17} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {imageMode && files.some((file) => file.type.startsWith("image/")) && (
        <p className="text-xs text-slate-500">ছবির Preview উপরে দেখা যাচ্ছে। মূল ফাইল পরিবর্তন করা হয়নি।</p>
      )}

      {status && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/25" aria-live="polite" aria-atomic="true">
          <div className="flex items-start gap-3">
            {progress === 100 ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" /> : <span className="mt-1 h-3 w-3 shrink-0 animate-pulse rounded-full bg-emerald-600" />}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">{status}</p>
              <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-200/80">{progress === 100 ? "ফলাফল প্রস্তুত। নিচে দেখুন বা ডাউনলোড করুন।" : "কাজটি আপনার ব্রাউজারে চলছে। পরবর্তী অবস্থা এখানে দেখানো হবে।"}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-emerald-200 dark:bg-emerald-900"><div className="h-full rounded-full bg-emerald-600 transition-[width] duration-300" style={{ width: progress + "%" }} /></div><p className="mt-1 text-right text-[11px] font-semibold tabular-nums text-emerald-800 dark:text-emerald-200">{progress}%</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
