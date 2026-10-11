import { createDeviceId, isDeviceId } from "@/lib/device/id";

export function resolveDeviceId(
  cookieDeviceId: string | null,
  requestedDeviceId: string | null,
): string {
  if (cookieDeviceId && isDeviceId(cookieDeviceId)) {
    return cookieDeviceId;
  }
  if (requestedDeviceId && isDeviceId(requestedDeviceId)) {
    return requestedDeviceId;
  }
  return createDeviceId();
}
