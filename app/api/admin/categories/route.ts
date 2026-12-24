import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";
const allowed = new Set(["image", "pdf", "text", "developer", "seo"]);

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  try {
    const result = await pool.query("SELECT slug,name,description,enabled,sort_order FROM toolnest_categories ORDER BY sort_order,name");
    return NextResponse.json({ categories: result.rows });
  } catch {
    return NextResponse.json({ error: "ক্যাটাগরি লোড করা যায়নি" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.slug !== "string" || !allowed.has(body.slug)) return NextResponse.json({ error: "ক্যাটাগরি সঠিক নয়" }, { status: 400 });
  const result = await pool.query(
    "UPDATE toolnest_categories SET name=COALESCE($2,name),description=COALESCE($3,description),enabled=COALESCE($4,enabled),updated_at=now() WHERE slug=$1 RETURNING slug,name,description,enabled,sort_order",
    [body.slug, typeof body.name==="string" && body.name.trim() ? body.name.trim().slice(0,80) : null, typeof body.description==="string" ? body.description.slice(0,300) : null, typeof body.enabled==="boolean" ? body.enabled : null]
  );
  if (!result.rowCount) return NextResponse.json({ error: "ক্যাটাগরি পাওয়া যায়নি" }, { status: 404 });
  return NextResponse.json({ category: result.rows[0] });
}
