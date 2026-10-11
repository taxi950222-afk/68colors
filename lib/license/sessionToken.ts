import { createHmac, timingSafeEqual } from "node:crypto";

export const LICENSE_COOKIE = "chroma_license";

export function signLicenseSession(licenseId: string, secret: string): string {
  const payload = Buffer.from(JSON.stringify({ sub: licenseId }), "utf8").toString(
    "base64url",
  );
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function readLicenseIdFromSession(
  value: string | undefined,
  secret: string,
): string | null {
  if (!value) {
    return null;
  }
  const [payload, signature] = value.split(".");
  if (!payload || !signature) {
    return null;
  }
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: unknown;
    };
    return typeof parsed.sub === "string" ? parsed.sub : null;
  } catch {
    return null;
  }
}
