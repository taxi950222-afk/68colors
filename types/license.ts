export type LicenseStatus =
  | "UNUSED"
  | "ACTIVATED"
  | "COMPLETED"
  | "DISABLED"
  | "EXPIRED";

export type LicenseRecord = {
  id: string;
  productId: string;
  tokenHash: string;
  status: LicenseStatus;
  deviceIdHash: string | null;
  firstActivatedAt: string | null;
  lastSeenAt: string | null;
  createdAt: string;
  expiresAt: string | null;
  maxDevices: number;
};

export type LicenseDenial =
  | "INVALID"
  | "DISABLED"
  | "EXPIRED"
  | "DEVICE_MISMATCH";

export type LicenseVerifyResult =
  | { ok: true; license: LicenseRecord }
  | { ok: false; reason: LicenseDenial };

export type AdminLicenseView = {
  id: string;
  productId: string;
  status: LicenseStatus;
  deviceBound: boolean;
  firstActivatedAt: string | null;
  lastSeenAt: string | null;
  createdAt: string;
  expiresAt: string | null;
};

export type AdminAuditEntry = {
  id: string;
  action: string;
  licenseId: string | null;
  createdAt: string;
};
