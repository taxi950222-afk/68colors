import { describe, expect, it } from "vitest";
import { hashDeviceId } from "@/lib/device/hash";
import { createDeviceId, isDeviceId } from "@/lib/device/id";
import { resolveDeviceId } from "@/lib/device/resolve";
import {
  readDeviceIdFromSession,
  signDeviceSession,
} from "@/lib/device/sessionToken";
import { LicenseService } from "@/lib/license/licenseService";
import { MemoryLicenseRepository } from "@/lib/license/memoryRepository";
import { hashLicenseToken, generateLicenseToken, tokensMatch } from "@/lib/license/token";
import {
  readLicenseIdFromSession,
  signLicenseSession,
} from "@/lib/license/sessionToken";

const PEPPER = "test-pepper";

function service() {
  return new LicenseService(new MemoryLicenseRepository(), PEPPER);
}

describe("license tokens", () => {
  it("hashes tokens and never stores the plaintext", () => {
    const token = generateLicenseToken();
    const hash = hashLicenseToken(token, PEPPER);
    expect(hash).not.toBe(token);
    expect(hash).toHaveLength(64);
    expect(hashLicenseToken(token, PEPPER)).toBe(hash);
    expect(hashLicenseToken(token, "other")).not.toBe(hash);
  });

  it("creates unique tokens", () => {
    expect(generateLicenseToken()).not.toBe(generateLicenseToken());
  });

  it("compares hashes in a length-safe way", () => {
    const hash = hashLicenseToken("abc", PEPPER);
    expect(tokensMatch(hash, hash)).toBe(true);
    expect(tokensMatch(hash, hashLicenseToken("xyz", PEPPER))).toBe(false);
  });
});

describe("LicenseService", () => {
  it("accepts a newly created token and binds the first device", async () => {
    const licenses = service();
    const created = await licenses.createLicense();
    const deviceA = createDeviceId();
    const verified = await licenses.activateToken(created.token, deviceA);
    expect(verified.ok).toBe(true);
    if (verified.ok) {
      expect(verified.license.tokenHash).toBe(
        hashLicenseToken(created.token, PEPPER),
      );
      expect(verified.license.status).toBe("ACTIVATED");
      expect(verified.license.deviceIdHash).toBe(hashDeviceId(deviceA, PEPPER));
      expect(verified.license.deviceIdHash).not.toBe(deviceA);
    }
  });

  it("lets the same device reopen the link", async () => {
    const licenses = service();
    const created = await licenses.createLicense();
    const deviceA = createDeviceId();
    await licenses.activateToken(created.token, deviceA);
    const again = await licenses.activateToken(created.token, deviceA);
    expect(again.ok).toBe(true);
    if (again.ok) {
      expect(again.license.deviceIdHash).toBe(hashDeviceId(deviceA, PEPPER));
      expect(again.license.lastSeenAt).toBeTruthy();
    }
  });

  it("rejects a second device until admin reset", async () => {
    const licenses = service();
    const created = await licenses.createLicense();
    const deviceA = createDeviceId();
    const deviceB = createDeviceId();
    await licenses.activateToken(created.token, deviceA);
    const blocked = await licenses.activateToken(created.token, deviceB);
    expect(blocked).toEqual({ ok: false, reason: "DEVICE_MISMATCH" });

    const reset = await licenses.resetDevice(created.license.id);
    expect(reset?.deviceIdHash).toBeNull();
    const rebound = await licenses.activateToken(created.token, deviceB);
    expect(rebound.ok).toBe(true);
    if (rebound.ok) {
      expect(rebound.license.deviceIdHash).toBe(hashDeviceId(deviceB, PEPPER));
    }
  });

  it("rejects session checks without the bound device hash", async () => {
    const licenses = service();
    const created = await licenses.createLicense();
    const deviceA = createDeviceId();
    await licenses.activateToken(created.token, deviceA);
    const missing = await licenses.verifyExisting(created.license.id, null);
    expect(missing).toEqual({ ok: false, reason: "DEVICE_MISMATCH" });
    const ok = await licenses.verifyExisting(
      created.license.id,
      hashDeviceId(deviceA, PEPPER),
    );
    expect(ok.ok).toBe(true);
  });

  it("rejects an invalid token", async () => {
    const licenses = service();
    const verified = await licenses.verifyToken("not-a-real-license-token-value");
    expect(verified).toEqual({ ok: false, reason: "INVALID" });
  });

  it("rejects a disabled token", async () => {
    const licenses = service();
    const created = await licenses.createLicense();
    await licenses.disable(created.license.id);
    const verified = await licenses.verifyToken(created.token);
    expect(verified).toEqual({ ok: false, reason: "DISABLED" });
  });

  it("rejects an expired token", async () => {
    const licenses = service();
    const created = await licenses.createLicense({
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    });
    const verified = await licenses.verifyToken(created.token);
    expect(verified).toEqual({ ok: false, reason: "EXPIRED" });
  });
});

describe("license session token", () => {
  it("round-trips a signed license id", () => {
    const signed = signLicenseSession("license-1", "secret");
    expect(readLicenseIdFromSession(signed, "secret")).toBe("license-1");
    expect(readLicenseIdFromSession(signed, "wrong")).toBeNull();
    expect(readLicenseIdFromSession("tampered.sig", "secret")).toBeNull();
  });
});

describe("device identity", () => {
  it("creates UUID v4 device ids", () => {
    const id = createDeviceId();
    expect(isDeviceId(id)).toBe(true);
    expect(createDeviceId()).not.toBe(id);
  });

  it("prefers the cookie device over a requested id", () => {
    const cookie = createDeviceId();
    const requested = createDeviceId();
    expect(resolveDeviceId(cookie, requested)).toBe(cookie);
    expect(resolveDeviceId(null, requested)).toBe(requested);
    expect(isDeviceId(resolveDeviceId(null, null))).toBe(true);
  });

  it("round-trips a signed device cookie", () => {
    const deviceId = createDeviceId();
    const signed = signDeviceSession(deviceId, "secret");
    expect(readDeviceIdFromSession(signed, "secret")).toBe(deviceId);
    expect(readDeviceIdFromSession(signed, "wrong")).toBeNull();
  });
});
