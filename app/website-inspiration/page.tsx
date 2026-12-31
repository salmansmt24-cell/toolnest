import type { Metadata } from "next";
import WebsiteReferenceFinder from "@/components/WebsiteReferenceFinder";
export const metadata: Metadata = {
  title: "Website Reference Finder",
  description: "Find real website inspiration and design references for client projects by category.",
  alternates: { canonical: "/website-inspiration" },
};
export default function Page() { return <WebsiteReferenceFinder />; }
