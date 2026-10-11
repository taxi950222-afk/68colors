import { createHmac, timingSafeEqual } from "node:crypto";

export const DEVICE_COOKIE = "chroma_device";

export function signDeviceSession(deviceId: string, secret: string): string {
  const payload = Buffer.from(JSON.stringify({ did: deviceId }), "utf8").toString(
    "base64url",
  );
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function readDeviceIdFromSession(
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
      did?: unknown;
    };
    return typeof parsed.did === "string" ? parsed.did : null;
  } catch {
    return null;
  }
}
