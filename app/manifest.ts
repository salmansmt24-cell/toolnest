import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ToolNest — Free Online Tools",
    short_name: "ToolNest",
    description: "Free browser-based tools for images, PDFs, text and everyday work.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    background_color: "#f7f8f4",
    theme_color: "#1d5b43",
    categories: ["utilities", "productivity"],
    icons: [{ src: "/toolnest-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
