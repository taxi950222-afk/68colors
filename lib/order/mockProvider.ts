import type {
  OrderProvider,
  OrderStatus,
  VerifiedOrder,
  VerifyOrderInput,
} from "@/types/order";

const STATUSES: OrderStatus[] = ["paid", "refunded", "pending", "invalid"];

export class MockOrderProvider implements OrderProvider {
  async verifyOrder(input: VerifyOrderInput): Promise<VerifiedOrder> {
    const parsed = parsePayload(input.payload);
    return {
      provider: "mock",
      externalOrderId: input.externalOrderId,
      status: parsed.status,
      productId: parsed.productId,
      paidAt: parsed.status === "paid" ? new Date().toISOString() : undefined,
    };
  }
}

function parsePayload(payload: unknown): {
  status: OrderStatus;
  productId: string;
} {
  if (!payload || typeof payload !== "object") {
    return { status: "paid", productId: "chroma" };
  }
  const record = payload as Record<string, unknown>;
  const status = record.status;
  const productId =
    typeof record.productId === "string" && record.productId.trim()
      ? record.productId.trim()
      : "chroma";
  if (typeof status !== "string") {
    return { status: "paid", productId };
  }
  if (!STATUSES.includes(status as OrderStatus)) {
    return { status: "invalid", productId };
  }
  return { status: status as OrderStatus, productId };
}
