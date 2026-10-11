export function getSessionSecret(): string {
  const secret = process.env.LICENSE_SESSION_SECRET;
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("LICENSE_SESSION_SECRET is required in production.");
  }
  return "dev-session-secret-not-for-production";
}
