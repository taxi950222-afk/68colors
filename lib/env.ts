/**
 * Development unlock lets the quiz run without a purchase token.
 * License gating lands in Phase 8. Never treat this as authorization in production.
 */
export function isDevUnlock(): boolean {
  if (process.env.NEXT_PUBLIC_DEV_UNLOCK === "true") {
    return true;
  }
  if (process.env.NEXT_PUBLIC_DEV_UNLOCK === "false") {
    return false;
  }
  return process.env.NODE_ENV !== "production";
}
