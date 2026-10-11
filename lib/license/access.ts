import "server-only";

import { hashDeviceId } from "@/lib/device/hash";
import { getDeviceIdFromCookies } from "@/lib/device/session";
import { isDevUnlock } from "@/lib/env";
import { getLicensePepper, getLicenseService } from "@/lib/license/server";
import { getLicenseIdFromCookies } from "@/lib/license/session";
import type { LicenseDenial } from "@/types/license";

export type QuizAccess =
  | { ok: true; source: "dev" | "license" }
  | { ok: false; reason: LicenseDenial | "MISSING" };

export async function getQuizAccess(): Promise<QuizAccess> {
  if (isDevUnlock()) {
    return { ok: true, source: "dev" };
  }
  const licenseId = await getLicenseIdFromCookies();
  if (!licenseId) {
    return { ok: false, reason: "MISSING" };
  }
  const deviceId = await getDeviceIdFromCookies();
  const deviceIdHash = deviceId ? hashDeviceId(deviceId, getLicensePepper()) : null;
  const verified = await getLicenseService().verifyExisting(licenseId, deviceIdHash);
  if (!verified.ok) {
    return { ok: false, reason: verified.reason };
  }
  return { ok: true, source: "license" };
}
