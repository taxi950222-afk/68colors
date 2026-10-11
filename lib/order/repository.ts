import type { OrderRecord, OrderStatus } from "@/types/order";

export type CreateOrderInput = {
  provider: string;
  externalOrderId: string;
  licenseId: string;
  status: OrderStatus;
};

export interface OrderRepository {
  findByProviderOrder(
    provider: string,
    externalOrderId: string,
  ): Promise<OrderRecord | null>;
  create(input: CreateOrderInput): Promise<OrderRecord>;
}
