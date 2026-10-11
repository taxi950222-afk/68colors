import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export function generateLicenseToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashLicenseToken(token: string, pepper: string): string {
  return createHmac("sha256", pepper).update(token).digest("hex");
}

export function tokensMatch(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}
