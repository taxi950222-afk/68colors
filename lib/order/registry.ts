import { UnknownProviderError } from "@/lib/order/errors";
import { MockOrderProvider } from "@/lib/order/mockProvider";
import { XiaohongshuOrderProvider } from "@/lib/order/xiaohongshuProvider";
import type { OrderProvider } from "@/types/order";

export function getOrderProvider(provider: string): OrderProvider {
  switch (provider) {
    case "mock":
      return new MockOrderProvider();
    case "xiaohongshu":
      return new XiaohongshuOrderProvider();
    default:
      throw new UnknownProviderError(provider);
  }
}
