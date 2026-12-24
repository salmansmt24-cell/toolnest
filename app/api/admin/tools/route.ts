import { NextRequest, NextResponse } from "next/server";
import { tools as starterTools, categories as starterCategories } from "@/lib/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const categories = new Set(["image", "pdf", "text", "developer", "seo"]);

export async function GET() {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  try {
    const { pool } = await import("@/lib/auth");
    let result = await pool.query("SELECT slug,name,category,description,keywords,enabled,sort_order FROM toolnest_tools ORDER BY sort_order,name");
    if (result.rowCount === 0) {
      for (let i = 0; i < starterCategories.length; i++) {
        const category = starterCategories[i];
        await pool.query("INSERT INTO toolnest_categories(slug,name,description,sort_order) VALUES($1,$2,$3,$4) ON CONFLICT(slug) DO NOTHING", [category.slug, category.name, category.description, i]);
      }
      for (let i = 0; i < starterTools.length; i++) {
        const tool = starterTools[i];
        await pool.query("INSERT INTO toolnest_tools(slug,name,category,description,keywords,sort_order) VALUES($1,$2,$3,$4,$5::jsonb,$6) ON CONFLICT(slug) DO NOTHING", [tool.slug, tool.name, tool.category, tool.description, JSON.stringify(tool.keywords), i]);
      }
      result = await pool.query("SELECT slug,name,category,description,keywords,enabled,sort_order FROM toolnest_tools ORDER BY sort_order,name");
    }
    return NextResponse.json({ tools: result.rows });
  } catch {
    return NextResponse.json({ error: "টুলের তালিকা লোড করা যায়নি" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.slug !== "string" || !slugPattern.test(body.slug) ||
      typeof body.name !== "string" || !body.name.trim() || body.name.length > 100 ||
      typeof body.description !== "string" || body.description.length > 500 ||
      !categories.has(body.category)) {
    return NextResponse.json({ error: "তথ্য সঠিক নয়" }, { status: 400 });
  }
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query(
      "INSERT INTO toolnest_tools(slug,name,category,description,keywords,sort_order) VALUES($1,$2,$3,$4,$5::jsonb,COALESCE((SELECT MAX(sort_order)+1 FROM toolnest_tools),0)) RETURNING slug,name,category,description,keywords,enabled,sort_order",
      [body.slug, body.name.trim(), body.category, body.description.trim(), JSON.stringify(Array.isArray(body.keywords) ? body.keywords.filter((x: unknown)=>typeof x === "string").slice(0,20) : [])]
    );
    return NextResponse.json({ tool: result.rows[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "টুল তৈরি করা যায়নি; একই Slug আগে থাকতে পারে" }, { status: 409 });
  }
}

export async function PATCH(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.slug !== "string" || !slugPattern.test(body.slug)) return NextResponse.json({ error: "Slug সঠিক নয়" }, { status: 400 });
  const updates: string[] = [];
  const values: unknown[] = [body.slug];
  const add = (column: string, value: unknown) => { values.push(value); updates.push(`${column}=$${values.length}`); };
  if (typeof body.name === "string" && body.name.trim() && body.name.length <= 100) add("name", body.name.trim());
  if (typeof body.description === "string" && body.description.length <= 500) add("description", body.description.trim());
  if (typeof body.category === "string" && categories.has(body.category)) add("category", body.category);
  if (typeof body.enabled === "boolean") add("enabled", body.enabled);
  if (Array.isArray(body.keywords)) add("keywords", JSON.stringify(body.keywords.filter((x: unknown)=>typeof x === "string").slice(0,20)));
  if (!updates.length) return NextResponse.json({ error: "পরিবর্তনের তথ্য নেই" }, { status: 400 });
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query(`UPDATE toolnest_tools SET ${updates.join(",")},updated_at=now() WHERE slug=$1 RETURNING slug,name,category,description,keywords,enabled,sort_order`, values);
    if (!result.rowCount) return NextResponse.json({ error: "টুল পাওয়া যায়নি" }, { status: 404 });
    return NextResponse.json({ tool: result.rows[0] });
  } catch {
    return NextResponse.json({ error: "টুল আপডেট করা যায়নি" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/admin");
  if (!await requireAdmin()) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 401 });
  const slug = request.nextUrl.searchParams.get("slug") || "";
  if (!slugPattern.test(slug)) return NextResponse.json({ error: "Slug সঠিক নয়" }, { status: 400 });
  try {
    const { pool } = await import("@/lib/auth");
    const result = await pool.query("DELETE FROM toolnest_tools WHERE slug=$1 RETURNING slug", [slug]);
    if (!result.rowCount) return NextResponse.json({ error: "টুল পাওয়া যায়নি" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "টুল মুছে ফেলা যায়নি" }, { status: 500 });
  }
}
