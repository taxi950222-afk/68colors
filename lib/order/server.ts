import "server-only";

import { MemoryOrderRepository } from "@/lib/order/memoryRepository";
import { OrderFulfillment } from "@/lib/order/fulfill";
import type { OrderRepository } from "@/lib/order/repository";
import { SupabaseOrderRepository } from "@/lib/order/supabaseRepository";
import { isSupabaseConfigured } from "@/lib/license/supabaseAdmin";
import { getLicenseService } from "@/lib/license/server";

const globalState = globalThis as typeof globalThis & {
  chromaMemoryOrders?: MemoryOrderRepository;
};

export function getOrderRepository(): OrderRepository {
  if (isSupabaseConfigured()) {
    return new SupabaseOrderRepository();
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Supabase is required to fulfill orders in production.");
  }
  const existing = globalState.chromaMemoryOrders;
  if (!existing || typeof existing.findByProviderOrder !== "function") {
    const created = new MemoryOrderRepository();
    globalState.chromaMemoryOrders = created;
    return created;
  }
  return existing;
}

export function getOrderFulfillment(): OrderFulfillment {
  return new OrderFulfillment(getLicenseService(), getOrderRepository());
}
