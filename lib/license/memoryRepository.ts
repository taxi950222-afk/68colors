import { randomUUID } from "node:crypto";
import type { CreateLicenseInput, LicenseRepository } from "@/lib/license/repository";
import { nowIso } from "@/lib/license/repository";
import type { AdminAuditEntry, LicenseRecord } from "@/types/license";

export class MemoryLicenseRepository implements LicenseRepository {
  private readonly byHash = new Map<string, LicenseRecord>();
  private readonly byId = new Map<string, LicenseRecord>();
  private readonly audits: AdminAuditEntry[] = [];

  async create(input: CreateLicenseInput): Promise<LicenseRecord> {
    const record: LicenseRecord = {
      id: randomUUID(),
      productId: input.productId ?? "chroma",
      tokenHash: input.tokenHash,
      status: "UNUSED",
      deviceIdHash: null,
      firstActivatedAt: null,
      lastSeenAt: null,
      createdAt: nowIso(),
      expiresAt: input.expiresAt ?? null,
      maxDevices: 1,
    };
    this.byHash.set(record.tokenHash, record);
    this.byId.set(record.id, record);
    return record;
  }

  async findByTokenHash(tokenHash: string): Promise<LicenseRecord | null> {
    return this.byHash.get(tokenHash) ?? null;
  }

  async findById(id: string): Promise<LicenseRecord | null> {
    return this.byId.get(id) ?? null;
  }

  async save(record: LicenseRecord): Promise<LicenseRecord> {
    this.byHash.set(record.tokenHash, record);
    this.byId.set(record.id, record);
    return record;
  }

  async list(): Promise<LicenseRecord[]> {
    return [...this.byId.values()].sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt),
    );
  }

  async appendAudit(
    action: string,
    licenseId: string | null,
  ): Promise<AdminAuditEntry> {
    const entry: AdminAuditEntry = {
      id: randomUUID(),
      action,
      licenseId,
      createdAt: nowIso(),
    };
    this.audits.push(entry);
    return entry;
  }

  async listAudits(): Promise<AdminAuditEntry[]> {
    return [...this.audits];
  }
}
