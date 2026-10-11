import "server-only";

import { getAdminSecret } from "@/lib/admin/secret";
import { secretsEqual } from "@/lib/admin/password";
import {
  ADMIN_COOKIE,
  isAdminSessionValue,
} from "@/lib/admin/sessionToken";
import { readCookieFromHeader } from "@/lib/http/cookieHeader";

export function isAdminAuthorized(request: Request): boolean {
  const secret = getAdminSecret();
  if (!secret) {
    return false;
  }
  const headerSecret = request.headers.get("x-admin-secret") ?? "";
  if (headerSecret && secretsEqual(headerSecret, secret)) {
    return true;
  }
  return isAdminSessionValue(
    readCookieFromHeader(request.headers.get("cookie"), ADMIN_COOKIE),
    secret,
  );
}
