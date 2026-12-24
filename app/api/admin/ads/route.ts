import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const providers = new Set(["custom", "adsense", "adsterra"]);
const placements = new Set(["header", "tools-top", "tool-bottom", "footer"]);

export async function GET() {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query("SELECT id,name,provider,placement,code,enabled,updated_at FROM toolnest_ad_slots ORDER BY placement,name");
    return NextResponse.json({ slots: result.rows });
  } catch {
    return NextResponse.json({ error: "Ad slots লোড করা যায়নি" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string" || !/^[a-z0-9][a-z0-9_-]{1,39}$/.test(body.id) ||
      typeof body.name !== "string" || !body.name.trim() || body.name.length > 80 ||
      !providers.has(body.provider) || !placements.has(body.placement) ||
      typeof body.code !== "string" || body.code.length > 12000) {
    return NextResponse.json({ error: "তথ্য সঠিক নয়" }, { status: 400 });
  }
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query("INSERT INTO toolnest_ad_slots(id,name,provider,placement,code,enabled) VALUES($1,$2,$3,$4,$5,false) RETURNING id,name,provider,placement,code,enabled,updated_at", [body.id, body.name.trim(), body.provider, body.placement, body.code]);
    return NextResponse.json({ slot: result.rows[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "এই Ad Slot ID আগে থেকেই থাকতে পারে" }, { status: 409 });
  }
}

export async function PATCH(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string" || !/^[a-z0-9][a-z0-9_-]{1,39}$/.test(body.id)) return NextResponse.json({ error: "Slot ID সঠিক নয়" }, { status: 400 });
  const fields: string[] = [];
  const values: unknown[] = [body.id];
  const add = (column: string, value: unknown) => { values.push(value); fields.push(column + "=$" + values.length); };
  if (typeof body.name === "string" && body.name.trim() && body.name.length <= 80) add("name", body.name.trim());
  if (typeof body.provider === "string" && providers.has(body.provider)) add("provider", body.provider);
  if (typeof body.placement === "string" && placements.has(body.placement)) add("placement", body.placement);
  if (typeof body.code === "string" && body.code.length <= 12000) add("code", body.code);
  if (typeof body.enabled === "boolean") add("enabled", body.enabled);
  if (!fields.length) return NextResponse.json({ error: "কোনো পরিবর্তন পাওয়া যায়নি" }, { status: 400 });
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query("UPDATE toolnest_ad_slots SET " + fields.join(",") + ",updated_at=now() WHERE id=$1 RETURNING id,name,provider,placement,code,enabled,updated_at", values);
    if (!result.rowCount) return NextResponse.json({ error: "Ad Slot পাওয়া যায়নি" }, { status: 404 });
    return NextResponse.json({ slot: result.rows[0] });
  } catch {
    return NextResponse.json({ error: "Ad Slot আপডেট করা যায়নি" }, { status: 500 });
  }
}
