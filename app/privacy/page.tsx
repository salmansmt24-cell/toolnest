export const metadata = { title: "Privacy Policy" };

export default function Page() {
  return <main className="mx-auto max-w-3xl px-5 py-16">
    <h1 className="mb-6 text-4xl font-black">Privacy Policy</h1>
    <div className="space-y-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
      <p><strong>Browser-based processing.</strong> Most image, PDF, text and developer tools process selected files or entered content locally in your browser. ToolNest does not intentionally upload those files or their contents to its application server. Some features that require an external service, such as currency reference rates, send the minimum request data needed to that provider.</p>
      <p><strong>Anonymous usage analytics.</strong> When a tool page is opened, ToolNest records the tool identifier, event type and event timestamp so the site owner can understand which tools are useful. This event endpoint does not intentionally collect names, email addresses, IP addresses or the content of your files.</p>
      <p><strong>Account and admin data.</strong> If you sign in, authentication information and session records are stored to operate the account and protect the administration area.</p>
      <p><strong>Feedback.</strong> Information submitted through a feedback form, including any contact details you choose to provide, may be stored so the site owner can respond and improve the service.</p>
      <p><strong>Local storage.</strong> ToolNest may store preferences such as favourites and recently used tools in your browser. You can clear these through your browser settings.</p>
      <p><strong>Contact.</strong> For privacy questions or requests, use the Contact page on this website.</p>
    </div>
  </main>;
}
