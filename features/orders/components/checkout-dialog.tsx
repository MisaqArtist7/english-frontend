"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, CreditCard, Receipt, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import { ApiError, formatToman } from "@/lib/api-client";
import { createOrder, submitOrderReceipt } from "../services/order.service";
import type { OrderableType, OrderItem } from "../types/order.types";

export function CheckoutDialog({
  orderableType,
  orderableId,
  title,
  price,
  disabled,
  buttonLabel = "ثبت‌نام و پرداخت",
}: {
  orderableType: OrderableType;
  orderableId: number;
  title: string;
  price: number;
  disabled?: boolean;
  buttonLabel?: string;
}) {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [order, setOrder] = useState<OrderItem | null>(null);
  const [receiptUrl, setReceiptUrl] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateOrder(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("برای ثبت سفارش ابتدا از بالای صفحه وارد حساب کاربری شوید.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder(token, {
        orderableType,
        orderableId,
        couponCode: couponCode.trim() || undefined,
      });
      setOrder(created);
      if (created.status === "paid") {
        setDone(true);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در ایجاد سفارش.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitReceipt(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token || !order) return;
    if (!receiptUrl.trim()) {
      setError("لینک تصویر فیش واریزی را وارد کنید.");
      return;
    }

    setSubmitting(true);
    try {
      const updated = await submitOrderReceipt(
        order.id,
        receiptUrl.trim(),
        token,
      );
      setOrder(updated);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در ثبت فیش واریزی.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setOrder(null);
          setDone(false);
          setError(null);
          setReceiptUrl("");
        }
      }}
    >
      <DialogTrigger render={<Button className="w-full" disabled={disabled} />}>
        {buttonLabel}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-right">
          <div className="mb-1 inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CreditCard className="size-5" />
          </div>
          <DialogTitle>تکمیل ثبت‌نام (کارت‌به‌کارت)</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="space-y-4 py-2 text-center">
            <CheckCircle2 className="mx-auto size-12 text-primary" />
            <div className="space-y-1">
              <p className="text-sm font-bold">
                {order?.status === "paid"
                  ? "ثبت‌نام شما با موفقیت تایید و فعال شد!"
                  : "فیش واریزی ثبت شد و در صف بررسی ادمین قرار گرفت."}
              </p>
              <p className="text-xs text-muted-foreground">
                وضعیت سفارش خود را می‌توانید از پنل دانشجو پیگیری کنید.
              </p>
            </div>
            <Button className="w-full" onClick={() => setOpen(false)}>
              بستن
            </Button>
          </div>
        ) : !order ? (
          <form onSubmit={handleCreateOrder} className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 text-sm">
              <span className="text-muted-foreground">مبلغ قابل پرداخت:</span>
              <span className="font-bold text-primary">
                {formatToman(price)}
              </span>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="checkout-coupon"
                className="text-xs font-medium text-muted-foreground"
              >
                کد تخفیف (اختیاری)
              </label>
              <div className="relative">
                <Tag className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="checkout-coupon"
                  dir="ltr"
                  placeholder="WELCOME20"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="pr-9 text-left font-mono uppercase"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "در حال ایجاد سفارش..." : "ایجاد سفارش و ادامه"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSubmitReceipt} className="space-y-4">
            <div className="space-y-1.5 rounded-xl border border-primary/25 bg-primary/8 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">شماره سفارش:</span>
                <span className="font-mono font-bold">#{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">مبلغ نهایی:</span>
                <span className="font-bold text-primary">
                  {formatToman(order.finalAmount)}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <span>تخفیف اعمال‌شده:</span>
                  <span>{formatToman(order.discountAmount)}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="receipt-url"
                className="text-xs font-medium text-muted-foreground"
              >
                لینک تصویر فیش واریزی (`receiptImageUrl`)
              </label>
              <div className="relative">
                <Receipt className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="receipt-url"
                  dir="ltr"
                  placeholder="https://cdn.example.com/receipt.jpg"
                  value={receiptUrl}
                  onChange={(e) => setReceiptUrl(e.target.value)}
                  className="pr-9 text-left font-mono text-xs"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "در حال ثبت فیش..." : "ارسال فیش برای تایید ادمین"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
