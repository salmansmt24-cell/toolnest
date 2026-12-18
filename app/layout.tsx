import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "ToolNest — Free Online Tools", template: "%s | ToolNest" },
  description: "Free online tools for images, PDFs, text, developers and SEO.",
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "ToolNest", statusBarStyle: "default" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head>
    <meta name="google-adsense-account" content="ca-pub-6873699584541281" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6873699584541281" crossOrigin="anonymous"></script>
  </head><body><ServiceWorkerRegister /><Header />{children}<Footer /></body></html>;
}
