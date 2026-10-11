import { describe, expect, it } from "vitest";
import { LicenseService } from "@/lib/license/licenseService";
import { MemoryLicenseRepository } from "@/lib/license/memoryRepository";
import { ProviderNotImplementedError } from "@/lib/order/errors";
import { OrderFulfillment } from "@/lib/order/fulfill";
import { MemoryOrderRepository } from "@/lib/order/memoryRepository";
import { MockOrderProvider } from "@/lib/order/mockProvider";
import { getOrderProvider } from "@/lib/order/registry";
import { XiaohongshuOrderProvider } from "@/lib/order/xiaohongshuProvider";
import { readFileSync } from "node:fs";
import path from "node:path";

const PEPPER = "test-pepper";

function fulfillment() {
  return new OrderFulfillment(
    new LicenseService(new MemoryLicenseRepository(), PEPPER),
    new MemoryOrderRepository(),
  );
}

describe("MockOrderProvider", () => {
  it("treats a paid mock order as paid without calling a network API", async () => {
    const verified = await new MockOrderProvider().verifyOrder({
      provider: "mock",
      externalOrderId: "ord_paid_1",
      payload: { status: "paid" },
    });
    expect(verified.status).toBe("paid");
    expect(verified.productId).toBe("chroma");
  });

  it("does not issue a license for pending or refunded orders", async () => {
    const orders = fulfillment();
    const pending = await orders.fulfill(
      {
        provider: "mock",
        externalOrderId: "ord_pending",
        payload: { status: "pending" },
      },
      "http://localhost:3000",
    );
    const refunded = await orders.fulfill(
      {
        provider: "mock",
        externalOrderId: "ord_refunded",
        payload: { status: "refunded" },
      },
      "http://localhost:3000",
    );
    expect(pending).toEqual({ ok: false, reason: "pending" });
    expect(refunded).toEqual({ ok: false, reason: "refunded" });
  });
});

describe("OrderFulfillment", () => {
  it("issues a one-time test URL for a paid mock order", async () => {
    const orders = fulfillment();
    const first = await orders.fulfill(
      { provider: "mock", externalOrderId: "ord_1" },
      "http://localhost:3000",
    );
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.alreadyFulfilled).toBe(false);
      expect(first.url).toMatch(/^http:\/\/localhost:3000\/t\//);
      expect(first.token).toBeTruthy();
      expect(JSON.stringify(first.license)).not.toContain(first.token);
    }

    const second = await orders.fulfill(
      { provider: "mock", externalOrderId: "ord_1" },
      "http://localhost:3000",
    );
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.alreadyFulfilled).toBe(true);
      expect(second.token).toBeNull();
      expect(second.url).toBeNull();
      if (first.ok) {
        expect(second.license.id).toBe(first.license.id);
      }
    }
  });
});

describe("XiaohongshuOrderProvider", () => {
  it("is a stub and does not define an API client", async () => {
    const source = readFileSync(
      path.join(process.cwd(), "lib/order/xiaohongshuProvider.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/\bfetch\b/);
    expect(source).not.toMatch(/https:\/\//);
    await expect(
      new XiaohongshuOrderProvider().verifyOrder({
        provider: "xiaohongshu",
        externalOrderId: "xhs_1",
      }),
    ).rejects.toBeInstanceOf(ProviderNotImplementedError);
    expect(() => getOrderProvider("xiaohongshu")).not.toThrow();
  });
});
