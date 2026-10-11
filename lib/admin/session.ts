import "server-only";

import { cookies } from "next/headers";
import { getAdminSecret } from "@/lib/admin/secret";
import {
  ADMIN_COOKIE,
  isAdminSessionValue,
  signAdminSession,
} from "@/lib/admin/sessionToken";

export { ADMIN_COOKIE };

export function adminCookieOptions(): {
  httpOnly: true;
  sameSite: "lax";
  secure: boolean;
  path: "/";
  maxAge: number;
} {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}

export function buildAdminCookieValue(secret: string): string {
  return signAdminSession(secret);
}

export async function isAdminSession(): Promise<boolean> {
  const secret = getAdminSecret();
  if (!secret) {
    return false;
  }
  const jar = await cookies();
  return isAdminSessionValue(jar.get(ADMIN_COOKIE)?.value, secret);
}
