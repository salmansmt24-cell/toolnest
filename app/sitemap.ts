import type { MetadataRoute } from "next";
import { tools, categories } from "@/lib/tools";
import { siteUrl } from "@/lib/site";
import { softwareListings } from "@/lib/software";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/tools", "/categories", "/about", "/contact", "/privacy", "/terms", "/affiliate-disclosure", "/software", "/ai-tools", "/ai-tools/ai-writing-tools", "/ai-tools/ai-tools-for-small-business", "/ai-tools/ai-seo-tools", "/hosting", "/hosting/hostinger-review", ...softwareListings.map((item) => `/software/${item.slug}`), ...categories.map((category) => `/category/${category.slug}`), ...tools.map((tool) => `/tools/${tool.slug}`)];
  return paths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/tools/") ? 0.8 : 0.7,
  }));
}
