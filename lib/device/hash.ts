import { hashLicenseToken } from "@/lib/license/token";

export function hashDeviceId(deviceId: string, pepper: string): string {
  return hashLicenseToken(`device:${deviceId}`, pepper);
}
