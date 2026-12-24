import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query("SELECT id,type,message,email,page_url,status,created_at FROM toolnest_feedback ORDER BY created_at DESC LIMIT 100");
    return NextResponse.json({ feedback: result.rows });
  } catch {
    return NextResponse.json({ error: "Feedback লোড করা যায়নি" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isSafeInteger(id) || id < 1 || !["new", "reviewed", "resolved", "spam"].includes(body?.status)) {
    return NextResponse.json({ error: "তথ্য সঠিক নয়" }, { status: 400 });
  }
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query("UPDATE toolnest_feedback SET status=$2 WHERE id=$1 RETURNING id,status", [id, body.status]);
    if (!result.rowCount) return NextResponse.json({ error: "Feedback পাওয়া যায়নি" }, { status: 404 });
    return NextResponse.json({ item: result.rows[0] });
  } catch {
    return NextResponse.json({ error: "Feedback আপডেট করা যায়নি" }, { status: 500 });
  }
}
