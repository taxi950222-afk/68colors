import type { AdminAuditEntry, LicenseRecord, LicenseStatus } from "@/types/license";

export type CreateLicenseInput = {
  tokenHash: string;
  productId?: string;
  expiresAt?: string | null;
};

export interface LicenseRepository {
  create(input: CreateLicenseInput): Promise<LicenseRecord>;
  findByTokenHash(tokenHash: string): Promise<LicenseRecord | null>;
  findById(id: string): Promise<LicenseRecord | null>;
  save(record: LicenseRecord): Promise<LicenseRecord>;
  list(): Promise<LicenseRecord[]>;
  appendAudit(action: string, licenseId: string | null): Promise<AdminAuditEntry>;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function applyStatus(
  record: LicenseRecord,
  status: LicenseStatus,
  extra: Partial<LicenseRecord> = {},
): LicenseRecord {
  return {
    ...record,
    ...extra,
    status,
  };
}
