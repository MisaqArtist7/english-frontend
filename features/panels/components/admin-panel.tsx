"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  BookOpen,
  Check,
  Headphones,
  MessageSquare,
  Receipt,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import {
  approveComment,
  deleteComment,
  getPendingComments,
  type CommentItem,
} from "@/features/comments";
import {
  createCoupon,
  getAdminOrders,
  getCoupons,
  reviewOrder,
  type CouponItem,
  type OrderItem,
} from "@/features/orders";
import { CourseManager } from "@/features/courses/components/course-manager";
import { AdminPlacementPanel } from "@/features/placement-tests/components/admin-placement-panel";
import { PodcastManager } from "@/features/podcasts/components/podcast-manager";
import { getManagePodcasts } from "@/features/podcasts/services/podcast.client";
import { ApiError, apiRequest, formatToman } from "@/lib/api-client";

type AdminTab =
  | "orders"
  | "placements"
  | "coupons"
  | "comments"
  | "instructors"
  | "courses"
  | "podcasts";

export function AdminPanel() {
  const { token } = useAuth();
  const [tab, setTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [podcastCount, setPodcastCount] = useState<number>(0);
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  // Coupon form
  const [couponCode, setCouponCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage",
  );
  const [discountValue, setDiscountValue] = useState("20");
  const [maxUses] = useState("100");

  // Quick instructor verify form
  const [instructorId, setInstructorId] = useState("");

  useEffect(() => {
    let active = true;
    if (!token) return;

    Promise.allSettled([
      getAdminOrders(token, "pending_approval"),
      getCoupons(token),
      getPendingComments(token),
      getManagePodcasts(token),
    ]).then(([ord, cpn, cmt, pod]) => {
      if (!active) return;
      if (ord.status === "fulfilled") setOrders(ord.value);
      if (cpn.status === "fulfilled") setCoupons(cpn.value);
      if (cmt.status === "fulfilled") setComments(cmt.value);
      if (pod.status === "fulfilled") setPodcastCount(pod.value.length);
    });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleReviewOrder(
    orderId: number,
    decision: "paid" | "rejected",
  ) {
    setFeedback(null);
    const note =
      adminNotes[orderId] ?? (decision === "paid" ? "تایید شد" : "فیش نامعتبر");
    if (!token) return;
    try {
      await reviewOrder(orderId, decision, note, token);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setFeedback(
        decision === "paid"
          ? `سفارش #${orderId} تایید شد و ثبت‌نام + اعتبار مکالمه آزاد اعمال گردید.`
          : `سفارش #${orderId} رد شد.`,
      );
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در بررسی سفارش.",
      );
    }
  }

  async function handleCreateCoupon(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!token) return;
    try {
      const created = await createCoupon(token, {
        code: couponCode.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        maxUses: Number(maxUses) || undefined,
      });
      setCoupons((prev) => [created, ...prev]);
      setCouponCode("");
      setFeedback("کد تخفیف جدید ساخته شد.");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در ساخت کد تخفیف.",
      );
    }
  }

  async function handleApproveComment(id: number) {
    setFeedback(null);
    if (!token) return;
    try {
      await approveComment(id, token);
      setComments((prev) => prev.filter((c) => c.id !== id));
      setFeedback("دیدگاه تایید و منتشر شد.");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در تایید دیدگاه.",
      );
    }
  }

  async function handleDeleteComment(id: number) {
    setFeedback(null);
    if (!token) return;
    try {
      await deleteComment(id, token);
      setComments((prev) => prev.filter((c) => c.id !== id));
      setFeedback("دیدگاه با موفقیت حذف شد.");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در حذف دیدگاه.",
      );
    }
  }

  async function handleVerifyInstructor(isVerified: boolean) {
    setFeedback(null);
    if (!instructorId.trim()) return;
    if (!token) return;
    try {
      await apiRequest(`/instructors/${instructorId.trim()}/verify`, {
        method: "PATCH",
        token,
        body: { isVerified },
      });
      setFeedback(
        isVerified
          ? `استاد #${instructorId} تایید شد و نقش instructor به او اعطا گردید.`
          : `تایید استاد #${instructorId} لغو شد.`,
      );
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در تغییر وضعیت استاد.",
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">پنل مدیریت (Admin Console)</h1>
          <p className="text-sm text-muted-foreground">
            تایید فیش‌های کارت‌به‌کارت، مدیریت کدهای تخفیف، تایید دیدگاه‌ها،
            احرازهویت اساتید و مدیریت دسترسی کاربران
          </p>
        </div>

        <Button
          size="sm"
          render={<Link href="/panel/admin/users" />}
          className="gap-1.5"
        >
          <Users className="size-4" />
          مدیریت کاربران و دسترسی‌ها
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">
                فیش‌های در انتظار تایید
              </p>
              <p className="mt-1 text-2xl font-extrabold text-primary">
                {orders.length}
              </p>
            </div>
            <Receipt className="size-8 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">کدهای تخفیف</p>
              <p className="mt-1 text-2xl font-extrabold">{coupons.length}</p>
            </div>
            <Tag className="size-8 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">
                دیدگاه‌های منتظر بررسی
              </p>
              <p className="mt-1 text-2xl font-extrabold">{comments.length}</p>
            </div>
            <MessageSquare className="size-8 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">اپیزودهای پادکست</p>
              <p className="mt-1 text-2xl font-extrabold">{podcastCount}</p>
            </div>
            <Headphones className="size-8 text-primary/70" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2">
        {(
          [
            { id: "orders", label: "بررسی فیش‌ها", icon: Receipt },
            { id: "placements", label: "تعیین سطح‌ها", icon: Award },
            { id: "coupons", label: "کدهای تخفیف", icon: Tag },
            { id: "comments", label: "صف دیدگاه‌ها", icon: MessageSquare },
            { id: "instructors", label: "تایید اساتید", icon: BadgeCheck },
            { id: "courses", label: "مدیریت دوره‌ها", icon: BookOpen },
            { id: "podcasts", label: "مدیریت پادکست‌ها", icon: Headphones },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              size="sm"
              variant={tab === item.id ? "default" : "ghost"}
              onClick={() => setTab(item.id)}
              className="gap-1.5"
            >
              <Icon className="size-4" />
              {item.label}
            </Button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      {tab === "orders" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              صف بررسی فیش‌های کارت‌به‌کارت
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {orders.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                سفارش در انتظار تاییدی وجود ندارد.
              </p>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold">
                        سفارش #{order.id} —{" "}
                        {order.user?.fullName ?? `کاربر #${order.userId}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        مبلغ نهایی: {formatToman(order.finalAmount)} • نوع:{" "}
                        {order.orderableType}
                      </p>
                    </div>
                    {order.receiptImageUrl && (
                      <a
                        href={order.receiptImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        مشاهده تصویر فیش
                      </a>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      placeholder="یادداشت ادمین (اختیاری)..."
                      value={adminNotes[order.id] ?? ""}
                      onChange={(e) =>
                        setAdminNotes((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                    />
                    <Button
                      size="sm"
                      className="gap-1"
                      onClick={() => handleReviewOrder(order.id, "paid")}
                    >
                      <Check className="size-4" />
                      تایید پرداخت
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="gap-1"
                      onClick={() => handleReviewOrder(order.id, "rejected")}
                    >
                      <X className="size-4" />
                      رد فیش
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {tab === "placements" && <AdminPlacementPanel />}

      {tab === "coupons" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                ساخت کد تخفیف جدید
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleCreateCoupon}
                className="grid gap-3 sm:grid-cols-4"
              >
                <Input
                  required
                  dir="ltr"
                  placeholder="WELCOME20"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="font-mono uppercase"
                />
                <select
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as "percentage" | "fixed")
                  }
                  className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="percentage">درصدی (%)</option>
                  <option value="fixed">مبلغ ثابت (تومان)</option>
                </select>
                <Input
                  required
                  type="number"
                  placeholder="مقدار تخفیف"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                />
                <Button type="submit">ایجاد کوپن</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">لیست کدهای تخفیف</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {coupons.map((cpn) => (
                <div
                  key={cpn.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-3.5 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Badge className="font-mono">{cpn.code}</Badge>
                    <span>
                      {cpn.discountType === "percentage"
                        ? `${cpn.discountValue}٪ تخفیف`
                        : formatToman(cpn.discountValue)}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    مصرف‌شده: {cpn.usedCount} / {cpn.maxUses ?? "∞"}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "comments" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              صف تایید دیدگاه‌ها
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {comments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                دیدگاه منتظر تاییدی وجود ندارد.
              </p>
            ) : (
              comments.map((cmt) => (
                <div
                  key={cmt.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-bold">
                      {cmt.user.fullName}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({cmt.commentableType} #{cmt.commentableId})
                      </span>
                    </p>
                    <p className="text-sm text-foreground">{cmt.body}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="xs"
                      onClick={() => handleApproveComment(cmt.id)}
                      className="gap-1"
                    >
                      <Check className="size-3.5" />
                      تایید
                    </Button>
                    <Button
                      size="xs"
                      variant="destructive"
                      onClick={() => handleDeleteComment(cmt.id)}
                      className="gap-1"
                    >
                      <Trash2 className="size-3.5" />
                      حذف
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {tab === "instructors" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              تایید یا لغو تایید مدرس
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">
              با تایید پروفایل مدرس، نقش `instructor` به‌صورت خودکار در
              `user_roles` برای کاربر ثبت می‌شود.
            </p>
            <div className="flex flex-wrap gap-2">
              <Input
                dir="ltr"
                placeholder="Instructor Profile ID (e.g. 1)"
                value={instructorId}
                onChange={(e) => setInstructorId(e.target.value)}
                className="max-w-56 font-mono"
              />
              <Button size="sm" onClick={() => handleVerifyInstructor(true)}>
                تایید استاد
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleVerifyInstructor(false)}
              >
                لغو تایید
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "courses" && <CourseManager canDelete />}

      {tab === "podcasts" && (
        <PodcastManager canDelete onCountChange={setPodcastCount} />
      )}
    </div>
  );
}
