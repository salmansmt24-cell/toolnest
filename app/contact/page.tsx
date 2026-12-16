import FeedbackForm from "@/components/FeedbackForm";

export const metadata = { title: "Contact ToolNest", description: "Contact ToolNest support or send feedback and feature suggestions." };

export default function Page() {
  return <main className="mx-auto max-w-3xl px-5 py-16"><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-700">We are listening</p><h1 className="mt-3 text-4xl font-black">Contact ToolNest</h1><p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">Have a question, found a problem or want a new tool? Send a message using the form below. You can include an email address if you would like a reply.</p><FeedbackForm/></main>;
}
