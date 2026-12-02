export type OrderableType = "course" | "live_class";

export type OrderStatus =
  | "pending"
  | "pending_approval"
  | "paid"
  | "rejected";

export interface OrderItem {
  id: number;
  userId: number;
  orderableType: OrderableType;
  orderableId: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  paymentMethod: "card_to_card" | "gateway";
  receiptImageUrl: string | null;
  status: OrderStatus;
  adminNote: string | null;
  paidAt: string | null;
  createdAt: string;
  user?: {
    id: number;
    fullName: string;
    phone: string;
  };
}

export interface CouponItem {
  id: number;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
}
