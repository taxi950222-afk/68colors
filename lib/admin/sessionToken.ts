import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "chroma_admin";

export function signAdminSession(secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", iat: Date.now() }),
    "utf8",
  ).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function isAdminSessionValue(
  value: string | undefined,
  secret: string,
): boolean {
  if (!value) {
    return false;
  }
  const [payload, signature] = value.split(".");
  if (!payload || !signature) {
    return false;
  }
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      role?: unknown;
    };
    return parsed.role === "admin";
  } catch {
    return false;
  }
}
