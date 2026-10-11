import { LicenseDenied } from "@/components/license/LicenseDenied";
import type { LicenseDenial } from "@/types/license";

const REASONS: LicenseDenial[] = [
  "INVALID",
  "DISABLED",
  "EXPIRED",
  "DEVICE_MISMATCH",
];

export default async function LicenseDeniedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const matched = REASONS.find((item) => item === reason);
  return <LicenseDenied reason={matched ?? "INVALID"} />;
}
