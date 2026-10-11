export function getAdminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET;
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return "dev-admin-secret-not-for-production";
}
