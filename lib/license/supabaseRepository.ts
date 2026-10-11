import "server-only";

import type { CreateLicenseInput, LicenseRepository } from "@/lib/license/repository";
import { createSupabaseAdmin } from "@/lib/license/supabaseAdmin";
import type { AdminAuditEntry, LicenseRecord, LicenseStatus } from "@/types/license";

type LicenseRow = {
  id: string;
  product_id: string;
  token_hash: string;
  status: LicenseStatus;
  device_id_hash: string | null;
  first_activated_at: string | null;
  last_seen_at: string | null;
  created_at: string;
  expires_at: string | null;
  max_devices: number;
};

export class SupabaseLicenseRepository implements LicenseRepository {
  private readonly client = createSupabaseAdmin();

  async create(input: CreateLicenseInput): Promise<LicenseRecord> {
    const { data, error } = await this.client
      .from("licenses")
      .insert({
        product_id: input.productId ?? "chroma",
        token_hash: input.tokenHash,
        status: "UNUSED",
        expires_at: input.expiresAt ?? null,
        max_devices: 1,
      })
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(error?.message ?? "Failed to create license.");
    }
    return fromRow(data);
  }

  async findByTokenHash(tokenHash: string): Promise<LicenseRecord | null> {
    const { data, error } = await this.client
      .from("licenses")
      .select("*")
      .eq("token_hash", tokenHash)
      .maybeSingle();
    if (error) {
      throw new Error(error.message);
    }
    return data ? fromRow(data) : null;
  }

  async findById(id: string): Promise<LicenseRecord | null> {
    const { data, error } = await this.client
      .from("licenses")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      throw new Error(error.message);
    }
    return data ? fromRow(data) : null;
  }

  async save(record: LicenseRecord): Promise<LicenseRecord> {
    const { data, error } = await this.client
      .from("licenses")
      .update({
        status: record.status,
        device_id_hash: record.deviceIdHash,
        first_activated_at: record.firstActivatedAt,
        last_seen_at: record.lastSeenAt,
        expires_at: record.expiresAt,
      })
      .eq("id", record.id)
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(error?.message ?? "Failed to update license.");
    }
    return fromRow(data);
  }

  async list(): Promise<LicenseRecord[]> {
    const { data, error } = await this.client
      .from("licenses")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []).map(fromRow);
  }

  async appendAudit(
    action: string,
    licenseId: string | null,
  ): Promise<AdminAuditEntry> {
    const { data, error } = await this.client
      .from("admin_audit_log")
      .insert({
        action,
        license_id: licenseId,
      })
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(error?.message ?? "Failed to write admin audit log.");
    }
    return {
      id: data.id as string,
      action: data.action as string,
      licenseId: (data.license_id as string | null) ?? null,
      createdAt: data.created_at as string,
    };
  }
}

function fromRow(row: LicenseRow): LicenseRecord {
  return {
    id: row.id,
    productId: row.product_id,
    tokenHash: row.token_hash,
    status: row.status,
    deviceIdHash: row.device_id_hash,
    firstActivatedAt: row.first_activated_at,
    lastSeenAt: row.last_seen_at,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    maxDevices: row.max_devices,
  };
}
