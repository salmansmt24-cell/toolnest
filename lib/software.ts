export type SoftwareCategory = "writing" | "research" | "design" | "productivity" | "marketing";
export type SoftwareListing = {
  slug: string;
  name: string;
  category: SoftwareCategory;
  summary: string;
  bestFor: string;
  strengths: string[];
  considerations: string[];
  website: string;
  pricingNote: string;
};

export const softwareCategories: { value: SoftwareCategory | "all"; label: string }[] = [
  { value: "all", label: "All categories" },
  { value: "writing", label: "Writing & assistants" },
  { value: "research", label: "Research & search" },
  { value: "design", label: "Design & creativity" },
  { value: "productivity", label: "Productivity" },
  { value: "marketing", label: "Marketing" },
];

// Editorial starting points, not paid tests or rankings. Verify current product
// features, regional availability and pricing on each provider's official site.
export const softwareListings: SoftwareListing[] = [
  { slug: "chatgpt", name: "ChatGPT", category: "writing", summary: "An AI assistant for drafting, analysis, learning, coding help and everyday workflows.", bestFor: "General-purpose assistance across many tasks.", strengths: ["Broad range of everyday use cases", "Supports iterative drafting and analysis", "Useful for brainstorming and explanations"], considerations: ["Verify model and usage limits by plan", "Review generated facts and citations", "Avoid sharing sensitive data without checking terms"], website: "https://chatgpt.com/", pricingNote: "Free access and paid plans may be available; check current regional terms." },
  { slug: "claude", name: "Claude", category: "writing", summary: "An AI assistant often used for writing, document work, reasoning and coding support.", bestFor: "Long-form drafting, document review and structured thinking.", strengths: ["Useful for writing and document-based tasks", "Supports iterative refinement", "Can assist with code explanations"], considerations: ["Check context and usage limits", "Verify important facts independently", "Feature availability can vary by plan and region"], website: "https://claude.ai/", pricingNote: "Plan availability and limits can change; confirm with the provider." },
  { slug: "gemini", name: "Google Gemini", category: "research", summary: "Google's AI assistant for questions, writing, learning and supported Google ecosystem workflows.", bestFor: "People who want an AI assistant alongside Google services.", strengths: ["General research and writing assistance", "Google ecosystem integrations may be available", "Useful for summarising and brainstorming"], considerations: ["Check which integrations are included in your account", "Verify sources and current information", "Review data controls before uploading files"], website: "https://gemini.google.com/", pricingNote: "Free and paid options may vary by country and account." },
  { slug: "perplexity", name: "Perplexity", category: "research", summary: "An answer and research tool designed around web discovery and source-linked responses.", bestFor: "Starting research and discovering sources to inspect.", strengths: ["Source links help continue research", "Useful for exploring unfamiliar topics", "Can organise follow-up questions"], considerations: ["Open and read cited sources yourself", "Check source quality and publication dates", "Confirm search and usage limits"], website: "https://www.perplexity.ai/", pricingNote: "Check the current free and paid plan details on its website." },
  { slug: "canva", name: "Canva", category: "design", summary: "A visual design platform for presentations, social graphics, documents and marketing assets.", bestFor: "Non-specialists creating everyday visual content.", strengths: ["Template-led design workflows", "Useful for social and presentation assets", "Collaboration features may help teams"], considerations: ["Check asset licensing for your intended use", "Some content and features may require a paid plan", "Review export formats and brand controls"], website: "https://www.canva.com/", pricingNote: "Plan tiers and included assets can change." },
  { slug: "grammarly", name: "Grammarly", category: "writing", summary: "A writing assistant focused on grammar, clarity, tone and communication support.", bestFor: "Reviewing and polishing everyday written communication.", strengths: ["Writing feedback during editing", "Tone and clarity assistance", "Useful for repeated communication workflows"], considerations: ["Review suggestions rather than accepting blindly", "Check supported languages and integrations", "Review privacy settings for workplace content"], website: "https://www.grammarly.com/", pricingNote: "Check current free and paid feature differences." },
  { slug: "notion", name: "Notion", category: "productivity", summary: "A workspace for notes, documents, projects, databases and team knowledge.", bestFor: "Organising shared knowledge and lightweight project workflows.", strengths: ["Flexible pages and databases", "Combines notes and team documentation", "Templates can speed up setup"], considerations: ["Plan the workspace structure before scaling", "Check member and automation limits", "AI features and pricing may be separate or plan-dependent"], website: "https://www.notion.com/", pricingNote: "Workspace and AI pricing depend on current plan terms." },
  { slug: "jasper", name: "Jasper", category: "marketing", summary: "An AI content platform positioned around marketing teams and brand-focused workflows.", bestFor: "Marketing teams evaluating structured content production.", strengths: ["Marketing-oriented workflows", "Brand and campaign use cases", "Team processes may suit repeatable content work"], considerations: ["Assess whether the workflow justifies the cost", "Check seats, usage and brand controls", "Review output carefully for claims and accuracy"], website: "https://www.jasper.ai/", pricingNote: "Check current plans, trial terms and billing directly." },
];

export function getSoftware(slug: string) {
  return softwareListings.find((item) => item.slug === slug);
}
