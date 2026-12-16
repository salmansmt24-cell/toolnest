import { NextRequest, NextResponse } from "next/server";
import { tools } from "@/lib/tools";
import { pool } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.slug !== "string" || !tools.some((tool) => tool.slug === body.slug) ||
      !["open", "complete"].includes(body.event_type)) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
  try {
    await pool.query("INSERT INTO toolnest_tool_events(tool_slug,event_type) VALUES($1,$2)", [body.slug, body.event_type]);
    return NextResponse.json({ success: true }, { status: 202 });
  } catch {
    return NextResponse.json({ error: "Event could not be recorded" }, { status: 503 });
  }
}
