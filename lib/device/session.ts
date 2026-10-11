import "server-only";

import { cookies } from "next/headers";
import { isDeviceId } from "@/lib/device/id";
import {
  DEVICE_COOKIE,
  readDeviceIdFromSession,
  signDeviceSession,
} from "@/lib/device/sessionToken";
import { getSessionSecret } from "@/lib/license/secrets";

export { DEVICE_COOKIE };

export function buildDeviceCookieValue(deviceId: string): string {
  return signDeviceSession(deviceId, getSessionSecret());
}

export async function getDeviceIdFromCookies(): Promise<string | null> {
  const jar = await cookies();
  const deviceId = readDeviceIdFromSession(
    jar.get(DEVICE_COOKIE)?.value,
    getSessionSecret(),
  );
  return deviceId && isDeviceId(deviceId) ? deviceId : null;
}
