import { hashDeviceId } from "@/lib/device/hash";
import { generateLicenseToken, hashLicenseToken, tokensMatch } from "@/lib/license/token";
import { applyStatus, nowIso, type LicenseRepository } from "@/lib/license/repository";
import type { LicenseRecord, LicenseVerifyResult } from "@/types/license";

export type CreateLicenseResult = {
  token: string;
  license: LicenseRecord;
};

export class LicenseService {
  constructor(
    private readonly repository: LicenseRepository,
    private readonly pepper: string,
  ) {}

  async createLicense(options: {
    productId?: string;
    expiresAt?: string | null;
  } = {}): Promise<CreateLicenseResult> {
    const token = generateLicenseToken();
    const license = await this.repository.create({
      tokenHash: hashLicenseToken(token, this.pepper),
      productId: options.productId,
      expiresAt: options.expiresAt,
    });
    await this.audit("create", license.id);
    return { token, license };
  }

  async listLicenses(): Promise<LicenseRecord[]> {
    return this.repository.list();
  }

  async getLicense(id: string): Promise<LicenseRecord | null> {
    return this.repository.findById(id);
  }

  async verifyToken(token: string): Promise<LicenseVerifyResult> {
    if (!token || token.trim().length < 16) {
      return { ok: false, reason: "INVALID" };
    }
    const tokenHash = hashLicenseToken(token.trim(), this.pepper);
    const license = await this.repository.findByTokenHash(tokenHash);
    if (!license) {
      return { ok: false, reason: "INVALID" };
    }
    return this.evaluate(license);
  }

  async verifyExisting(
    licenseId: string,
    deviceIdHash: string | null,
  ): Promise<LicenseVerifyResult> {
    const license = await this.repository.findById(licenseId);
    if (!license) {
      return { ok: false, reason: "INVALID" };
    }
    const evaluated = await this.evaluate(license);
    if (!evaluated.ok) {
      return evaluated;
    }
    return this.assertDevice(evaluated.license, deviceIdHash);
  }

  async activateToken(
    token: string,
    deviceId: string,
  ): Promise<LicenseVerifyResult> {
    const verified = await this.verifyToken(token);
    if (!verified.ok) {
      return verified;
    }
    const deviceIdHash = hashDeviceId(deviceId, this.pepper);
    const bound = this.assertDevice(verified.license, deviceIdHash);
    if (!bound.ok) {
      return bound;
    }
    const now = nowIso();
    const next = applyStatus(
      bound.license,
      bound.license.status === "UNUSED" ? "ACTIVATED" : bound.license.status,
      {
        deviceIdHash,
        firstActivatedAt: bound.license.firstActivatedAt ?? now,
        lastSeenAt: now,
      },
    );
    const saved = await this.repository.save(next);
    return { ok: true, license: saved };
  }

  async disable(licenseId: string): Promise<LicenseRecord | null> {
    const license = await this.repository.findById(licenseId);
    if (!license) {
      return null;
    }
    const saved = await this.repository.save(applyStatus(license, "DISABLED"));
    await this.audit("disable", saved.id);
    return saved;
  }

  async resetDevice(licenseId: string): Promise<LicenseRecord | null> {
    const license = await this.repository.findById(licenseId);
    if (!license) {
      return null;
    }
    const saved = await this.repository.save({
      ...license,
      deviceIdHash: null,
    });
    await this.audit("reset-device", saved.id);
    return saved;
  }

  async recordAdminAction(action: string, licenseId: string | null): Promise<void> {
    await this.audit(action, licenseId);
  }

  private async audit(action: string, licenseId: string | null): Promise<void> {
    try {
      await this.repository.appendAudit(action, licenseId);
    } catch {
      // License mutations must not fail because the audit log is unavailable.
    }
  }

  private assertDevice(
    license: LicenseRecord,
    deviceIdHash: string | null,
  ): LicenseVerifyResult {
    if (!license.deviceIdHash) {
      return { ok: true, license };
    }
    if (!deviceIdHash || !tokensMatch(license.deviceIdHash, deviceIdHash)) {
      return { ok: false, reason: "DEVICE_MISMATCH" };
    }
    return { ok: true, license };
  }

  private async evaluate(license: LicenseRecord): Promise<LicenseVerifyResult> {
    if (license.status === "DISABLED") {
      return { ok: false, reason: "DISABLED" };
    }
    if (license.status === "EXPIRED" || isExpired(license)) {
      if (license.status !== "EXPIRED") {
        await this.repository.save(applyStatus(license, "EXPIRED"));
      }
      return { ok: false, reason: "EXPIRED" };
    }
    return { ok: true, license };
  }
}

function isExpired(license: LicenseRecord): boolean {
  if (!license.expiresAt) {
    return false;
  }
  return Date.parse(license.expiresAt) <= Date.now();
}
