import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.message !== "string" || body.message.trim().length < 10 || body.message.length > 2000) {
    return NextResponse.json({ error: "Please enter a message between 10 and 2,000 characters." }, { status: 400 });
  }
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ success: true }, { status: 202 });
  const type = ["general", "bug", "suggestion"].includes(body.type) ? body.type : "general";
  const email = typeof body.email === "string" && body.email.trim() ? body.email.trim() : null;
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return NextResponse.json({ error: "Enter a valid email address or leave it blank." }, { status: 400 });
  }
  const pageUrl = typeof body.page_url === "string" && body.page_url.startsWith("/") && !body.page_url.startsWith("//") ? body.page_url.slice(0, 300) : null;
  try {
    await pool.query("INSERT INTO toolnest_feedback(type,message,email,page_url) VALUES($1,$2,$3,$4)", [type, body.message.trim(), email, pageUrl]);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Feedback could not be submitted right now. Please try again later." }, { status: 503 });
  }
}
