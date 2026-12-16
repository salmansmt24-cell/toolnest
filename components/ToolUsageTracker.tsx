"use client";

import { useEffect } from "react";

export default function ToolUsageTracker({ slug }: { slug: string }) {
  useEffect(() => {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, event_type: "open" }),
      keepalive: true,
    }).catch(() => undefined);
  }, [slug]);
  return null;
}
