import { randomUUID } from "node:crypto";
import { DuplicateOrderError } from "@/lib/order/errors";
import type { CreateOrderInput, OrderRepository } from "@/lib/order/repository";
import { nowIso } from "@/lib/license/repository";
import type { OrderRecord } from "@/types/order";

function orderKey(provider: string, externalOrderId: string): string {
  return `${provider}:${externalOrderId}`;
}

export class MemoryOrderRepository implements OrderRepository {
  private readonly byKey = new Map<string, OrderRecord>();

  async findByProviderOrder(
    provider: string,
    externalOrderId: string,
  ): Promise<OrderRecord | null> {
    return this.byKey.get(orderKey(provider, externalOrderId)) ?? null;
  }

  async create(input: CreateOrderInput): Promise<OrderRecord> {
    const key = orderKey(input.provider, input.externalOrderId);
    if (this.byKey.has(key)) {
      throw new DuplicateOrderError();
    }
    const record: OrderRecord = {
      id: randomUUID(),
      provider: input.provider,
      externalOrderId: input.externalOrderId,
      licenseId: input.licenseId,
      status: input.status,
      createdAt: nowIso(),
    };
    this.byKey.set(key, record);
    return record;
  }
}
