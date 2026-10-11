export type OrderStatus = "paid" | "refunded" | "pending" | "invalid";

export type VerifyOrderInput = {
  provider: string;
  externalOrderId: string;
  payload?: unknown;
};

export type VerifiedOrder = {
  provider: string;
  externalOrderId: string;
  status: OrderStatus;
  productId: string;
  paidAt?: string;
};

export type OrderRecord = {
  id: string;
  provider: string;
  externalOrderId: string;
  licenseId: string;
  status: OrderStatus;
  createdAt: string;
};

export interface OrderProvider {
  verifyOrder(input: VerifyOrderInput): Promise<VerifiedOrder>;
}
