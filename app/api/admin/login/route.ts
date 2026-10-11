import {
  ADMIN_COOKIE,
  adminCookieOptions,
  buildAdminCookieValue,
} from "@/lib/admin/session";
import { getAdminSecret } from "@/lib/admin/secret";
import { secretsEqual } from "@/lib/admin/password";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = getAdminSecret();
  if (!secret) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password : "";
  if (!password || !secretsEqual(password, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, buildAdminCookieValue(secret), adminCookieOptions());
  return response;
}
