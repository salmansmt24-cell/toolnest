import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {tools,getTool} from '@/lib/tools';
import ToolRunner from '@/components/ToolRunner';
import ToolCard from '@/components/ToolCard';
import ToolUsageTracker from '@/components/ToolUsageTracker';
import FileToPdf from '@/components/FileToPdf';

type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return tools.map(t=>({slug:t.slug}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;const t=getTool(slug);
  return {title:t?t.name+' — Free Online Tool':'Tool Not Found',description:t?.description};
}
export default async function Page({params}:Props){
  const {slug}=await params;const t=getTool(slug);if(!t)notFound();
  if(slug==='website-tech-analyzer'){
    return <main data-toolnest-legacy="website-tech-analyzer" className="w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-10">
      <ToolUsageTracker slug={slug}/>
      <ToolRunner slug={slug}/>
    </main>;
  }
  return <main className="max-w-6xl mx-auto px-5 py-14">
    <div className="max-w-3xl">
      <span className="text-blue-600 uppercase tracking-widest text-xs font-bold">{t.category} tool</span>
      <h1 className="text-4xl font-black mt-3">{t.name}</h1>
      <p className="text-slate-500 mt-3 mb-8">{t.description}</p>
      <ToolUsageTracker slug={slug}/>
      {slug==='file-to-pdf'?<FileToPdf/>:<ToolRunner slug={slug}/>}
      <section className="mt-12 prose">
        <h2 className="font-bold text-2xl">How to use {t.name}</h2>
        <p>Enter or upload your input, choose any available settings, then run the tool. Copy or download the result when it is ready.</p>
        <h2 className="font-bold text-2xl mt-6">Privacy and limitations</h2>
        <p>Processing for this tool runs in your browser where supported. Always review the result before using it in production. Large files may consume significant memory.</p>
      </section>
    </div>
    <h2 className="text-2xl font-bold mt-14 mb-5">Related tools</h2>
    <div className="grid md:grid-cols-3 gap-5">{tools.filter(x=>x.category===t.category&&x.slug!==slug).slice(0,3).map(x=><ToolCard key={x.slug} tool={x}/>)}</div>
  </main>;
}
