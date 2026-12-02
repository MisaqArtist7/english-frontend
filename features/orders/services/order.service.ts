import { apiRequest } from "@/lib/api-client";
import type {
  CouponItem,
  OrderableType,
  OrderItem,
  OrderStatus,
} from "../types/order.types";

export async function createOrder(
  token: string,
  payload: {
    orderableType: OrderableType;
    orderableId: number;
    couponCode?: string;
    paymentMethod?: "card_to_card" | "gateway";
  },
): Promise<OrderItem> {
  return apiRequest<OrderItem>("/orders", {
    method: "POST",
    token,
    body: {
      paymentMethod: "card_to_card",
      ...payload,
    },
  });
}

export async function submitOrderReceipt(
  orderId: number,
  receiptImageUrl: string,
  token: string,
): Promise<OrderItem> {
  return apiRequest<OrderItem>(`/orders/${orderId}/receipt`, {
    method: "PATCH",
    token,
    body: { receiptImageUrl },
  });
}

export async function getMyOrders(token: string): Promise<OrderItem[]> {
  return apiRequest<OrderItem[]>("/orders/my", { token });
}

export async function getAdminOrders(
  token: string,
  status?: OrderStatus,
): Promise<OrderItem[]> {
  const query = status ? `?status=${status}` : "";
  return apiRequest<OrderItem[]>(`/orders${query}`, { token });
}

export async function reviewOrder(
  orderId: number,
  decision: "paid" | "rejected",
  adminNote: string,
  token: string,
): Promise<OrderItem> {
  return apiRequest<OrderItem>(`/orders/${orderId}/review`, {
    method: "PATCH",
    token,
    body: { decision, adminNote },
  });
}

export async function getCoupons(token: string): Promise<CouponItem[]> {
  return apiRequest<CouponItem[]>("/orders/coupons", { token });
}

export async function createCoupon(
  token: string,
  payload: {
    code: string;
    discountType: "percentage" | "fixed";
    discountValue: number;
    maxUses?: number;
    expiresAt?: string;
    isActive?: boolean;
  },
): Promise<CouponItem> {
  return apiRequest<CouponItem>("/orders/coupons", {
    method: "POST",
    token,
    body: payload,
  });
}
