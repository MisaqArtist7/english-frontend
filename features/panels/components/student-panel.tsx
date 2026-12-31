"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  ExternalLink,
  GraduationCap,
  MessageSquare,
  Receipt,
  Sparkles,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import {
  cancelDiscussionBooking,
  getMyDiscussionBookings,
} from "@/features/discussions/services/discussion.client";
import type { DiscussionBookingItem } from "@/features/discussions/types/discussion.types";
import { getMyLiveClassEnrollments } from "@/features/live-classes/services/live-class.client";
import {
  getMyCalendar,
  type CalendarSessionItem,
} from "@/features/live-classes/services/scheduling.client";
import type { LiveClassItem } from "@/features/live-classes/types/live-class.types";
import {
  getMyOrders,
  submitOrderReceipt,
  type OrderItem,
} from "@/features/orders";
import { CompletePlacementRequestCard } from "@/features/placement-tests/components/complete-placement-request-card";
import { getMyPlacementAttempts } from "@/features/placement-tests/services/placement.client";
import {
  PLACEMENT_SKILL_LABELS,
  type PlacementAttempt,
  type PlacementSkill,
} from "@/features/placement-tests/types/placement.types";
import { ApiError, apiRequest, formatToman } from "@/lib/api-client";

type StudentTab =
  | "learning"
  | "discussions"
  | "orders"
  | "placements"
  | "apply";

const ORDER_STATUS_LABEL: Record<OrderItem["status"], string> = {
  pending: "در انتظار فیش",
  pending_approval: "در انتظار تایید ادمین",
  paid: "پرداخت‌شده",
  rejected: "رد شده",
};

export function StudentPanel() {
  const { user, token } = useAuth();
  const [tab, setTab] = useState<StudentTab>("learning");
  const [liveClasses, setLiveClasses] = useState<LiveClassItem[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<
    { enrollmentId: number; course: { id: number; title: string; slug: string; level: string } }[]
  >([]);
  const [calendar, setCalendar] = useState<CalendarSessionItem[]>([]);
  const [bookings, setBookings] = useState<DiscussionBookingItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [attempts, setAttempts] = useState<PlacementAttempt[]>([]);
  const [receiptInputs, setReceiptInputs] = useState<Record<number, string>>(
    {},
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  // Apply instructor form state
  const [headline, setHeadline] = useState("");
  const [slug, setSlug] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState("3");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) return;

    Promise.allSettled([
      getMyLiveClassEnrollments(token),
      apiRequest<
        { enrollmentId: number; course: { id: number; title: string; slug: string; level: string } }[]
      >("/courses/my-enrollments", { token }),
      getMyDiscussionBookings(token),
      getMyOrders(token),
      getMyPlacementAttempts(token),
      getMyCalendar(token),
    ]).then(([lc, crs, db, ord, att, cal]) => {
      if (!active) return;
      if (lc.status === "fulfilled") setLiveClasses(lc.value);
      if (crs.status === "fulfilled") setEnrolledCourses(crs.value);
      if (db.status === "fulfilled") setBookings(db.value);
      if (ord.status === "fulfilled") setOrders(ord.value);
      if (att.status === "fulfilled") setAttempts(att.value);
      if (cal.status === "fulfilled") setCalendar(cal.value);
    });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleReceiptSubmit(orderId: number) {
    setFeedback(null);
    const url = receiptInputs[orderId]?.trim();
    if (!url) {
      setFeedback("لینک تصویر فیش را وارد کنید.");
      return;
    }
    if (!token) return;
    try {
      const updated = await submitOrderReceipt(orderId, url, token);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setFeedback("فیش واریزی با موفقیت ارسال شد.");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در ارسال فیش واریزی.",
      );
    }
  }

  async function handleCancelBooking(discussionId: number) {
    if (!token) return;
    try {
      await cancelDiscussionBooking(discussionId, token);
      setBookings((prev) =>
        prev.filter((b) => b.discussionId !== discussionId),
      );
      setFeedback("رزرو جلسه لغو شد و اعتبار شما برگشت داده شد.");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در لغو رزرو جلسه.",
      );
    }
  }

  async function handleApplyInstructor(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!token) {
      setFeedback("برای ارسال درخواست تدریس ابتدا وارد حساب کاربری شوید.");
      return;
    }
    setApplying(true);
    try {
      await apiRequest("/instructors/apply", {
        method: "POST",
        token,
        body: {
          headline,
          slug,
          bio,
          languages: ["english"],
          experienceYears: Number(experienceYears) || 1,
        },
      });
      setFeedback(
        "درخواست همکاری شما با موفقیت ثبت شد و پس از بررسی ادمین تایید خواهد شد.",
      );
      setHeadline("");
      setSlug("");
      setBio("");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در ثبت درخواست تدریس.",
      );
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">پنل دانشجو</h1>
        <p className="text-sm text-muted-foreground">
          مدیریت دوره‌ها، کلاس‌های زنده، رزروهای مکالمه آزاد، سفارش‌ها و کارنامه
          تعیین سطح
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">کلاس‌های زنده فعال</p>
              <p className="mt-1 text-2xl font-extrabold">
                {liveClasses.length}
              </p>
            </div>
            <Video className="size-8 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">اعتبار مکالمه آزاد</p>
              <p className="mt-1 text-2xl font-extrabold text-primary">
                {user?.freeDiscussionCredits ?? 0}
              </p>
            </div>
            <Sparkles className="size-8 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">سفارش‌های ثبت‌شده</p>
              <p className="mt-1 text-2xl font-extrabold">{orders.length}</p>
            </div>
            <Receipt className="size-8 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">آخرین سطح CEFR</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-primary">
                {attempts[0]?.determinedLevel ?? "—"}
              </p>
            </div>
            <Award className="size-8 text-primary/70" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2">
        {(
          [
            { id: "learning", label: "دوره‌ها و کلاس‌های من", icon: BookOpen },
            { id: "discussions", label: "رزروهای مکالمه آزاد", icon: MessageSquare },
            { id: "orders", label: "سفارش‌ها و فیش واریزی", icon: Receipt },
            { id: "placements", label: "کارنامه تعیین سطح", icon: Award },
            { id: "apply", label: "درخواست تدریس", icon: GraduationCap },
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

      {tab === "learning" && (
        <div className="space-y-6">
          {calendar.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  برنامه جلسات پیش‌رو (تقویم آموزشی من)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {calendar.map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3.5"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="text-[11px]">
                          {item.type === "live_class_session"
                            ? "جلسه کلاس آنلاین"
                            : "مکالمه آزاد"}
                        </Badge>
                        <p className="text-sm font-bold">{item.title}</p>
                        {item.status === "rescheduled" && (
                          <Badge variant="secondary" className="text-[11px]">
                            تغییر زمان داده‌شده
                          </Badge>
                        )}
                        {item.status === "cancelled" && (
                          <Badge variant="destructive" className="text-[11px]">
                            لغو شده
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.parentTitle ? `${item.parentTitle} • ` : ""}
                        {new Date(item.startsAt).toLocaleString("fa-IR")}
                      </p>
                    </div>
                    {item.meetingUrl && item.status !== "cancelled" && (
                      <Button
                        size="xs"
                        className="gap-1"
                        render={
                          <a
                            href={item.meetingUrl}
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                      >
                        <ExternalLink className="size-3" />
                        ورود به جلسه
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              کلاس‌ها و دوره‌های ثبت‌نام‌شده
            </CardTitle>
            <Button size="xs" variant="outline" render={<Link href="/courses" />}>
              مشاهده دوره‌های جدید
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {liveClasses.length === 0 && enrolledCourses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                هنوز در دوره یا کلاس آنلاینی ثبت‌نام نکرده‌اید.
              </div>
            ) : (
              <>
                {enrolledCourses.map((item) => (
                  <div
                    key={`course-${item.enrollmentId}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">دوره ضبط‌شده</Badge>
                      <p className="text-sm font-bold">{item.course.title}</p>
                      <Badge variant="outline" className="font-mono text-xs">
                        {item.course.level}
                      </Badge>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      render={<Link href={`/courses/${item.course.slug}`} />}
                    >
                      مشاهده جلسات دوره
                    </Button>
                  </div>
                ))}
                {liveClasses.map((lc) => (
                <div
                  key={lc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4"
                >
                  <div>
                    <p className="text-sm font-bold">{lc.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {lc.scheduleDescription}
                    </p>
                  </div>
                  {lc.meetingUrl && (
                    <Button
                      size="sm"
                      className="gap-1.5"
                      render={
                        <a
                          href={lc.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                    >
                      <ExternalLink className="size-3.5" />
                      ورود به کلاس
                    </Button>
                  )}
                </div>
              ))}
              </>
            )}
          </CardContent>
        </Card>
        </div>
      )}

      {tab === "discussions" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              جلسات Free Discussion رزروشده
            </CardTitle>
            <Button
              size="xs"
              variant="outline"
              render={<Link href="/discussions" />}
            >
              رزرو جلسه جدید
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {bookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                جلسه مکالمه آزاد رزروشده‌ای ندارید.
              </div>
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4"
                >
                  <div>
                    <p className="text-sm font-bold">{b.discussion.topic}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(b.discussion.startAt).toLocaleString("fa-IR")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {b.discussion.meetingUrl && (
                      <Button
                        size="xs"
                        render={
                          <a
                            href={b.discussion.meetingUrl}
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                      >
                        لینک جلسه
                      </Button>
                    )}
                    <Button
                      size="xs"
                      variant="destructive"
                      onClick={() => handleCancelBooking(b.discussionId)}
                    >
                      لغو رزرو
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {tab === "orders" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              تاریخچه سفارش‌ها و ارسال فیش کارت‌به‌کارت
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold">
                      سفارش #{order.id}
                    </span>
                    <Badge variant="outline">
                      {order.orderableType === "course"
                        ? "دوره ضبط‌شده"
                        : "کلاس آنلاین"}
                    </Badge>
                  </div>
                  <Badge
                    variant={
                      order.status === "paid"
                        ? "default"
                        : order.status === "rejected"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {ORDER_STATUS_LABEL[order.status]}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>مبلغ نهایی: {formatToman(order.finalAmount)}</span>
                  <span>
                    تاریخ:{" "}
                    {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                  </span>
                </div>

                {order.adminNote && (
                  <p className="rounded-lg bg-card px-3 py-2 text-xs text-muted-foreground">
                    یادداشت ادمین: {order.adminNote}
                  </p>
                )}

                {order.status === "pending" && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      dir="ltr"
                      placeholder="https://cdn.example.com/receipt.jpg"
                      value={receiptInputs[order.id] ?? ""}
                      onChange={(e) =>
                        setReceiptInputs((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      className="font-mono text-xs"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleReceiptSubmit(order.id)}
                    >
                      ثبت فیش واریزی
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "placements" && (
        <div className="space-y-6">
          <CompletePlacementRequestCard />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">
                  سوابق آزمون‌های آنلاین سریع (سطح تخمینی)
                </CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  نتایج زیر بر اساس آزمون خودکار آنلاین بوده و تخمینی هستند.
                </p>
              </div>
              <Button
                size="xs"
                variant="outline"
                render={<Link href="/placement-tests" />}
              >
                آزمون جدید
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {attempts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  هنوز در آزمون تعیین سطح آنلاین شرکت نکرده‌اید.
                </div>
              ) : (
                attempts.map((att) => (
                  <div
                    key={att.id}
                    className="space-y-2 rounded-xl border border-border bg-muted/30 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold">
                          {att.test?.title ?? `آزمون #${att.testId}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          امتیاز: {att.score} از {att.maxScore} •{" "}
                          {new Date(att.completedAt).toLocaleDateString("fa-IR")}
                        </p>
                      </div>
                      <Badge variant="secondary" className="font-mono text-sm">
                        سطح تخمینی: {att.determinedLevel}
                      </Badge>
                    </div>
                    {att.skillResults && att.skillResults.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {att.skillResults.map((sr) => (
                          <Badge
                            key={sr.skill}
                            variant="outline"
                            className="text-[11px]"
                          >
                            {PLACEMENT_SKILL_LABELS[sr.skill as PlacementSkill] ??
                              sr.skill}
                            : {sr.estimatedLevel} ({sr.percentage}٪)
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "apply" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              فرم درخواست همکاری به عنوان مدرس
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleApplyInstructor} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    عنوان تخصصی (Headline)
                  </label>
                  <Input
                    required
                    placeholder="مثلاً: مدرس تخصصی آیلتس و مکالمه"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نامک انگلیسی پروفایل (Slug)
                  </label>
                  <Input
                    required
                    dir="ltr"
                    placeholder="ali-ahmadi"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  سابقه تدریس (سال)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  معرفی و سوابق تدریس (Bio)
                </label>
                <textarea
                  required
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="درباره مدارک بین‌المللی، سبک تدریس و تجربه خود بنویسید..."
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <Button type="submit" disabled={applying}>
                {applying ? "در حال ارسال..." : "ارسال درخواست تدریس"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
