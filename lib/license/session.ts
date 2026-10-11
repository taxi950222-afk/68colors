import "server-only";

import { cookies } from "next/headers";
import { getSessionSecret } from "@/lib/license/secrets";
import {
  LICENSE_COOKIE,
  readLicenseIdFromSession,
  signLicenseSession,
} from "@/lib/license/sessionToken";

export { LICENSE_COOKIE };

export function buildLicenseCookieValue(licenseId: string): string {
  return signLicenseSession(licenseId, getSessionSecret());
}

export async function setLicenseSessionCookie(licenseId: string): Promise<void> {
  const jar = await cookies();
  jar.set(LICENSE_COOKIE, buildLicenseCookieValue(licenseId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getLicenseIdFromCookies(): Promise<string | null> {
  const jar = await cookies();
  return readLicenseIdFromSession(jar.get(LICENSE_COOKIE)?.value, getSessionSecret());
}
