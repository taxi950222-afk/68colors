import { describe, expect, it } from "vitest";
import { secretsEqual } from "@/lib/admin/password";
import {
  isAdminSessionValue,
  signAdminSession,
} from "@/lib/admin/sessionToken";
import { toAdminLicenseView } from "@/lib/admin/view";
import { LicenseService } from "@/lib/license/licenseService";
import { MemoryLicenseRepository } from "@/lib/license/memoryRepository";
import { createDeviceId } from "@/lib/device/id";

const PEPPER = "test-pepper";

describe("admin session", () => {
  it("round-trips a signed admin cookie", () => {
    const signed = signAdminSession("admin-secret");
    expect(isAdminSessionValue(signed, "admin-secret")).toBe(true);
    expect(isAdminSessionValue(signed, "wrong")).toBe(false);
    expect(isAdminSessionValue("tampered.sig", "admin-secret")).toBe(false);
  });

  it("compares passwords in a length-safe way", () => {
    expect(secretsEqual("secret", "secret")).toBe(true);
    expect(secretsEqual("secret", "wrong1")).toBe(false);
    expect(secretsEqual("", "secret")).toBe(false);
  });
});

describe("admin license views", () => {
  it("never includes token hashes or device hashes", async () => {
    const repository = new MemoryLicenseRepository();
    const licenses = new LicenseService(repository, PEPPER);
    const created = await licenses.createLicense();
    await licenses.activateToken(created.token, createDeviceId());
    const [record] = await licenses.listLicenses();
    const view = toAdminLicenseView(record);
    const serialized = JSON.stringify(view);
    expect(serialized).not.toContain(created.token);
    expect(serialized).not.toContain(record.tokenHash);
    expect(view.deviceBound).toBe(true);
    expect("tokenHash" in view).toBe(false);
    expect("deviceIdHash" in view).toBe(false);
  });

  it("records create, disable, and reset-device audits", async () => {
    const repository = new MemoryLicenseRepository();
    const licenses = new LicenseService(repository, PEPPER);
    const created = await licenses.createLicense();
    await licenses.activateToken(created.token, createDeviceId());
    await licenses.resetDevice(created.license.id);
    await licenses.disable(created.license.id);
    const audits = await repository.listAudits();
    expect(audits.map((entry) => entry.action)).toEqual([
      "create",
      "reset-device",
      "disable",
    ]);
  });
});
