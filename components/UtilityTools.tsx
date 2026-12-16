"use client";

import { useState } from "react";

type Props = { slug: string };

function calculate(expression: string): number {
  const source = expression.replace(/\s+/g, "");
  if (!source || !/^[0-9.+*/()\-]+$/.test(source)) throw new Error("সঠিক গাণিতিক হিসাব লিখুন।");
  const tokens = source.match(/\d+(?:\.\d+)?|[()+*/-]/g) || [];
  if (tokens.join("") !== source) throw new Error("হিসাবে ভুল চিহ্ন রয়েছে।");
  const values: number[] = [];
  const operators: string[] = [];
  const priority = (op: string) => op === "+" || op === "-" ? 1 : 2;
  const apply = () => {
    const op = operators.pop();
    const right = values.pop();
    const left = values.pop();
    if (!op || left === undefined || right === undefined) throw new Error("হিসাবটি সম্পূর্ণ নয়।");
    if (op === "+") values.push(left + right);
    else if (op === "-") values.push(left - right);
    else if (op === "*") values.push(left * right);
    else {
      if (right === 0) throw new Error("শূন্য দিয়ে ভাগ করা যায় না।");
      values.push(left / right);
    }
  };
  let previous = "operator";
  for (const token of tokens) {
    if (/^\d/.test(token)) {
      if (previous === "number" || previous === ")") throw new Error("হিসাবের ফরম্যাট সঠিক নয়।");
      values.push(Number(token));
      previous = "number";
    } else if (token === "(") {
      if (previous === "number" || previous === ")") throw new Error("হিসাবের ফরম্যাট সঠিক নয়।");
      operators.push(token);
      previous = "(";
    } else if (token === ")") {
      if (previous === "operator" || previous === "(") throw new Error("বন্ধনী সঠিক নয়।");
      while (operators.length && operators[operators.length - 1] !== "(") apply();
      if (operators.pop() !== "(") throw new Error("বন্ধনী মেলেনি।");
      previous = ")";
    } else {
      if (token === "-" && previous === "operator") values.push(0);
      else if (previous === "operator" || previous === "(") throw new Error("অপারেটর সঠিক জায়গায় নেই।");
      while (operators.length && operators[operators.length - 1] !== "(" && priority(operators[operators.length - 1]) >= priority(token)) apply();
      operators.push(token);
      previous = "operator";
    }
  }
  if (previous === "operator" || previous === "(") throw new Error("হিসাবটি অসম্পূর্ণ।");
  while (operators.length) {
    if (operators[operators.length - 1] === "(") throw new Error("বন্ধনী মেলেনি।");
    apply();
  }
  if (values.length !== 1 || !Number.isFinite(values[0])) throw new Error("হিসাব করা যায়নি।");
  return values[0];
}

export default function UtilityTools({ slug }: Props) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("আপনার ইনপুট দিন বা প্রয়োজনীয় অপশন নির্বাচন করুন।");
  const [mode, setMode] = useState("encode");
  const [category, setCategory] = useState("length");
  const [from, setFrom] = useState("m");
  const [to, setTo] = useState("km");
  const [amount, setAmount] = useState("1");
  const [length, setLength] = useState(18);
  const [symbols, setSymbols] = useState(true);
  const [color, setColor] = useState("#2563eb");

  const run = () => {
    setError("");
    setResult("");
    try {
      let output = "";
      if (slug === "calculator") output = String(calculate(input));
      else if (slug === "url-encoder-decoder") output = mode === "decode" ? decodeURIComponent(input) : encodeURIComponent(input);
      else if (slug === "html-formatter") {
        const tokens = input.replace(/>\s*</g, "><").match(/<[^>]+>|[^<]+/g) || [];
        let depth = 0;
        output = tokens.map((token) => {
          const closing = /^<\//.test(token);
          const voidTag = /^<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)(\s|\/?>)/i.test(token);
          if (closing) depth = Math.max(0, depth - 1);
          const line = "  ".repeat(depth) + token.trim();
          if (/^<[^/!?][^>]*>$/.test(token) && !voidTag && !/\/>$/.test(token)) depth++;
          return line;
        }).filter(Boolean).join("\n");
      } else if (slug === "unit-converter") {
        const value = Number(amount);
        if (!Number.isFinite(value)) throw new Error("সঠিক সংখ্যা লিখুন।");
        if (category === "temperature") {
          const c = from === "C" ? value : from === "F" ? (value - 32) * 5 / 9 : value - 273.15;
          const converted = to === "C" ? c : to === "F" ? c * 9 / 5 + 32 : c + 273.15;
          output = String(Number(converted.toFixed(6)));
        } else {
          const units: Record<string, Record<string, number>> = {
            length: { m: 1, km: 1000, cm: .01, mm: .001, mi: 1609.344, ft: .3048 },
            weight: { kg: 1, g: .001, lb: .45359237, oz: .028349523125 },
          };
          const table = units[category];
          if (!table || !(from in table) || !(to in table)) throw new Error("একই ধরনের একক নির্বাচন করুন।");
          output = String(Number((value * table[from] / table[to]).toPrecision(10)));
        }
      } else if (slug === "password-generator") {
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789" + (symbols ? "!@#$%^&*()-_=+[]{};:,.?" : "");
        const random = new Uint32Array(length);
        crypto.getRandomValues(random);
        output = Array.from(random, (value) => alphabet[value % alphabet.length]).join("");
      } else if (slug === "color-picker") {
        const hex = color.slice(1);
        const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
        const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255;
        const light = (max + min) / 2, delta = max - min;
        let hue = 0, saturation = 0;
        if (delta) {
          saturation = delta / (1 - Math.abs(2 * light - 1));
          if (max === r / 255) hue = 60 * (((g - b) / 255 / delta) % 6);
          else if (max === g / 255) hue = 60 * ((b - r) / 255 / delta + 2);
          else hue = 60 * ((r - g) / 255 / delta + 4);
        }
        output = "HEX: " + color.toUpperCase() + "\nRGB: rgb(" + r + ", " + g + ", " + b + ")\nHSL: hsl(" + Math.round((hue + 360) % 360) + ", " + Math.round(saturation * 100) + "%, " + Math.round(light * 100) + "%)";
      } else throw new Error("এই টুলটি পাওয়া যায়নি।");
      setResult(output);
      setStatus("সফল হয়েছে — ফলাফল নিচে প্রস্তুত।");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "প্রসেসিং করা যায়নি।");
      setStatus("কাজটি সম্পন্ন হয়নি — ভুলটি ঠিক করে আবার চেষ্টা করুন।");
    }
  };

  const units = category === "length" ? ["m", "km", "cm", "mm", "mi", "ft"] : category === "weight" ? ["kg", "g", "lb", "oz"] : ["C", "F", "K"];

  return (
    <section className="panel space-y-5" aria-label="Tool workspace">
      {slug === "calculator" && <label className="block font-semibold">গাণিতিক হিসাব<input className="field mt-2 font-mono" value={input} onChange={(e) => setInput(e.target.value)} placeholder="উদাহরণ: (25 + 5) * 2 / 3" /></label>}
      {slug === "url-encoder-decoder" && <><select className="field" value={mode} onChange={(e) => setMode(e.target.value)}><option value="encode">Encode</option><option value="decode">Decode</option></select><label className="block font-semibold">টেক্সট বা URL<textarea className="field mt-2 min-h-32 font-mono" value={input} onChange={(e) => setInput(e.target.value)} /></label></>}
      {slug === "html-formatter" && <label className="block font-semibold">HTML কোড<textarea className="field mt-2 min-h-40 font-mono text-sm" value={input} onChange={(e) => setInput(e.target.value)} placeholder="<div><p>Hello</p></div>" /></label>}
      {slug === "unit-converter" && <div className="space-y-3">
        <label className="block">এককের ধরন<select className="field mt-1" value={category} onChange={(e) => { const value = e.target.value; setCategory(value); setFrom(value === "length" ? "m" : value === "weight" ? "kg" : "C"); setTo(value === "length" ? "km" : value === "weight" ? "lb" : "F"); }}><option value="length">দৈর্ঘ্য</option><option value="weight">ওজন</option><option value="temperature">তাপমাত্রা</option></select></label>
        <label className="block">পরিমাণ<input className="field mt-1" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <div className="grid grid-cols-2 gap-3"><label>যে একক থেকে<select className="field mt-1" value={from} onChange={(e) => setFrom(e.target.value)}>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label><label>যে এককে<select className="field mt-1" value={to} onChange={(e) => setTo(e.target.value)}>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label></div>
      </div>}
      {slug === "password-generator" && <div className="space-y-3"><label className="block">পাসওয়ার্ডের দৈর্ঘ্য: {length}<input className="w-full" type="range" min="8" max="64" value={length} onChange={(e) => setLength(Number(e.target.value))} /></label><label className="flex items-center gap-2"><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> বিশেষ চিহ্ন যুক্ত করো</label><p className="text-xs text-slate-500">পাসওয়ার্ডটি আপনার ব্রাউজারেই Web Crypto ব্যবহার করে তৈরি হবে।</p></div>}
      {slug === "color-picker" && <div className="space-y-3"><label className="block">রং নির্বাচন<input className="mt-2 h-16 w-full cursor-pointer" type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label><div className="rounded-xl p-6 text-center font-bold text-white" style={{ backgroundColor: color }}>{color.toUpperCase()}</div></div>}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60" aria-live="polite"><p className="text-sm font-semibold">{status}</p><p className="mt-1 text-xs text-slate-500">{result ? "ফলাফল কপি করুন অথবা ইনপুট পরিবর্তন করে আবার চালান।" : "Run চাপলে ToolNest আপনার দেওয়া তথ্য অনুযায়ী ফলাফল তৈরি করবে।"}</p></div>
      <button className="btn" onClick={run}>এখনই ফলাফল তৈরি করুন</button>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      {result && <div aria-live="polite" className="space-y-2 rounded-2xl border border-emerald-200 p-4 dark:border-emerald-900"><div className="flex items-center justify-between"><div><b>ফলাফল প্রস্তুত</b><p className="text-xs text-slate-500">নিচের আউটপুটটি ব্যবহার বা কপি করতে পারবেন।</p></div><button className="btn-secondary text-sm" onClick={() => navigator.clipboard.writeText(result)}>কপি</button></div><pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-100 p-4 text-sm">{result}</pre></div>}
    </section>
  );
}
