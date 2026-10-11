import { ProviderNotImplementedError } from "@/lib/order/errors";
import type { OrderProvider, VerifyOrderInput } from "@/types/order";

/**
 * Placeholder only. Do not invent Xiaohongshu HTTP endpoints, payloads, or signatures.
 * Implement after an official / compliant interface is confirmed.
 */
export class XiaohongshuOrderProvider implements OrderProvider {
  async verifyOrder(input: VerifyOrderInput): Promise<never> {
    void input;
    throw new ProviderNotImplementedError("xiaohongshu");
  }
}
