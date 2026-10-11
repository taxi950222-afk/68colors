import "server-only";

import { DuplicateOrderError } from "@/lib/order/errors";
import type { CreateOrderInput, OrderRepository } from "@/lib/order/repository";
import { createSupabaseAdmin } from "@/lib/license/supabaseAdmin";
import type { OrderRecord, OrderStatus } from "@/types/order";

type OrderRow = {
  id: string;
  provider: string;
  external_order_id: string;
  license_id: string;
  status: OrderStatus;
  created_at: string;
};

export class SupabaseOrderRepository implements OrderRepository {
  private readonly client = createSupabaseAdmin();

  async findByProviderOrder(
    provider: string,
    externalOrderId: string,
  ): Promise<OrderRecord | null> {
    const { data, error } = await this.client
      .from("orders")
      .select("*")
      .eq("provider", provider)
      .eq("external_order_id", externalOrderId)
      .maybeSingle();
    if (error) {
      throw new Error(error.message);
    }
    return data ? fromRow(data) : null;
  }

  async create(input: CreateOrderInput): Promise<OrderRecord> {
    const { data, error } = await this.client
      .from("orders")
      .insert({
        provider: input.provider,
        external_order_id: input.externalOrderId,
        license_id: input.licenseId,
        status: input.status,
      })
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") {
        throw new DuplicateOrderError();
      }
      throw new Error(error.message);
    }
    if (!data) {
      throw new Error("Failed to create order.");
    }
    return fromRow(data);
  }
}

function fromRow(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    provider: row.provider,
    externalOrderId: row.external_order_id,
    licenseId: row.license_id,
    status: row.status,
    createdAt: row.created_at,
  };
}
