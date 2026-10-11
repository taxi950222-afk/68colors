import { toAdminLicenseView } from "@/lib/admin/view";
import { DuplicateOrderError } from "@/lib/order/errors";
import { getOrderProvider } from "@/lib/order/registry";
import type { OrderRepository } from "@/lib/order/repository";
import type { LicenseService } from "@/lib/license/licenseService";
import { routes } from "@/lib/routes";
import type { AdminLicenseView } from "@/types/license";
import type { OrderStatus, VerifyOrderInput } from "@/types/order";

export type FulfillSuccess = {
  ok: true;
  alreadyFulfilled: boolean;
  license: AdminLicenseView;
  token: string | null;
  url: string | null;
};

export type FulfillFailure = {
  ok: false;
  reason: OrderStatus | "missing_order_id";
};

export class OrderFulfillment {
  constructor(
    private readonly licenses: LicenseService,
    private readonly orders: OrderRepository,
  ) {}

  async fulfill(
    input: VerifyOrderInput,
    origin: string,
  ): Promise<FulfillSuccess | FulfillFailure> {
    const externalOrderId = input.externalOrderId.trim();
    if (!externalOrderId) {
      return { ok: false, reason: "missing_order_id" };
    }

    const existing = await this.orders.findByProviderOrder(
      input.provider,
      externalOrderId,
    );
    if (existing) {
      const license = await this.licenses.getLicense(existing.licenseId);
      if (!license) {
        return { ok: false, reason: "invalid" };
      }
      return {
        ok: true,
        alreadyFulfilled: true,
        license: toAdminLicenseView(license),
        token: null,
        url: null,
      };
    }

    const verified = await getOrderProvider(input.provider).verifyOrder({
      ...input,
      externalOrderId,
    });
    if (verified.status !== "paid") {
      return { ok: false, reason: verified.status };
    }

    const created = await this.licenses.createLicense({
      productId: verified.productId,
    });
    try {
      await this.orders.create({
        provider: verified.provider,
        externalOrderId: verified.externalOrderId,
        licenseId: created.license.id,
        status: verified.status,
      });
    } catch (error) {
      if (error instanceof DuplicateOrderError) {
        const raced = await this.orders.findByProviderOrder(
          verified.provider,
          verified.externalOrderId,
        );
        if (raced) {
          const license = await this.licenses.getLicense(raced.licenseId);
          if (license) {
            return {
              ok: true,
              alreadyFulfilled: true,
              license: toAdminLicenseView(license),
              token: null,
              url: null,
            };
          }
        }
      }
      throw error;
    }

    await this.licenses.recordAdminAction("fulfill", created.license.id);
    return {
      ok: true,
      alreadyFulfilled: false,
      license: toAdminLicenseView(created.license),
      token: created.token,
      url: `${origin}${routes.token(created.token)}`,
    };
  }
}
