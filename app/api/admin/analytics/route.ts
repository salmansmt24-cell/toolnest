import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  try {
    const { pool } = await import("@/lib/auth");
    const [summary, popular, feedback] = await Promise.all([
      pool.query("SELECT COUNT(*)::int AS total_events, COUNT(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS events_7d, COUNT(*) FILTER (WHERE event_type='open' AND created_at >= now() - interval '7 days')::int AS opens_7d FROM toolnest_tool_events"),
      pool.query("SELECT tool_slug, COUNT(*)::int AS opens FROM toolnest_tool_events WHERE event_type='open' AND created_at >= now() - interval '30 days' GROUP BY tool_slug ORDER BY opens DESC LIMIT 10"),
      pool.query("SELECT status, COUNT(*)::int AS count FROM toolnest_feedback GROUP BY status ORDER BY status"),
    ]);
    return NextResponse.json({ summary: summary.rows[0], popular: popular.rows, feedback: feedback.rows });
  } catch {
    return NextResponse.json({ error: "Analytics লোড করা যায়নি" }, { status: 500 });
  }
}
