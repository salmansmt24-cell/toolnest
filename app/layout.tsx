import type { Metadata } from "next";
import Script from "next/script";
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
  verification: { google: "Fa9cMmnlYFpA8VfoVYG5YMOU-NhbAXDEihrsxGVkqOA" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "ToolNest", statusBarStyle: "default" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ServiceWorkerRegister />
        <Script
          id="monetag-in-page-push"
          src="https://nap5k.com/tag.min.js"
          data-zone="12517058"
          strategy="afterInteractive"
        />
        <Script
          id="monetag-vignette-banner"
          src="https://n6wxm.com/vignette.min.js"
          data-zone="12517063"
          strategy="afterInteractive"
        />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
