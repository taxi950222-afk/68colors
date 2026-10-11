import type { AdminLicenseView, LicenseRecord, LicenseStatus } from "@/types/license";

export function displayStatus(license: LicenseRecord): LicenseStatus {
  if (license.status === "DISABLED") {
    return "DISABLED";
  }
  if (
    license.status === "EXPIRED" ||
    (license.expiresAt !== null && Date.parse(license.expiresAt) <= Date.now())
  ) {
    return "EXPIRED";
  }
  return license.status;
}

export function toAdminLicenseView(license: LicenseRecord): AdminLicenseView {
  return {
    id: license.id,
    productId: license.productId,
    status: displayStatus(license),
    deviceBound: Boolean(license.deviceIdHash),
    firstActivatedAt: license.firstActivatedAt,
    lastSeenAt: license.lastSeenAt,
    createdAt: license.createdAt,
    expiresAt: license.expiresAt,
  };
}
