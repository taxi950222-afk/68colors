export const DEVICE_STORAGE_KEY = "chroma.device.v1";

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isDeviceId(value: string): boolean {
  return UUID_V4.test(value);
}

export function createDeviceId(): string {
  return crypto.randomUUID();
}

export function readStoredDeviceId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const value = window.localStorage.getItem(DEVICE_STORAGE_KEY);
    return value && isDeviceId(value) ? value : null;
  } catch {
    return null;
  }
}

export function persistDeviceId(deviceId: string): void {
  if (typeof window === "undefined" || !isDeviceId(deviceId)) {
    return;
  }
  try {
    window.localStorage.setItem(DEVICE_STORAGE_KEY, deviceId);
  } catch {
    // Private mode may block storage; the HttpOnly cookie remains the bind.
  }
}

export function getOrCreateStoredDeviceId(): string {
  const existing = readStoredDeviceId();
  if (existing) {
    return existing;
  }
  const created = createDeviceId();
  persistDeviceId(created);
  return created;
}
