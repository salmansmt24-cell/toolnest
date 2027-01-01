import { createHmac, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.CLAMAV_SCANNER_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.json({ message: "Scanner signing is not configured on the server." }, { status: 503 });
  }
  const origin = request.headers.get("origin");
  const allowedOrigin = process.env.CLAMAV_ALLOWED_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin || !allowedOrigin || origin !== new URL(allowedOrigin).origin) {
    return NextResponse.json({ message: "Origin is not allowed." }, { status: 403 });
  }
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ exp: now + 300, iat: now, origin, nonce: randomBytes(12).toString("hex") })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return NextResponse.json({ token: payload + "." + signature, expiresIn: 300 }, { headers: { "Cache-Control": "no-store" } });
}
