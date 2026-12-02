"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Phone, User, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api-client";
import { useAuth } from "../hooks/use-auth";
import { getDefaultPanelPath } from "../lib/role-routing";
import { requestOtp, verifyOtp } from "../services/auth.service";
import { AUTH_FLOW_STORAGE_KEY } from "./login-form";

const PHONE_REGEX = /^09\d{9}$/;

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, setSession } = useAuth();

  const initialPhone = searchParams.get("phone") ?? "";
  const pendingCode = searchParams.get("code") ?? "";

  const [phone, setPhone] = useState(initialPhone);
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDefaultPanelPath(user.roles));
    }
  }, [isLoading, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const normalizedPhone = phone.trim();
    const normalizedName = fullName.trim();

    if (!PHONE_REGEX.test(normalizedPhone)) {
      setError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
      return;
    }

    if (normalizedName.length < 2) {
      setError("نام و نام خانوادگی خود را کامل وارد کنید.");
      return;
    }

    setSubmitting(true);
    try {
      // If redirected from /auth/verify with an unconsumed valid OTP, complete verification directly!
      if (pendingCode.length === 6 && normalizedPhone === initialPhone) {
        try {
          const verified = await verifyOtp({
            phone: normalizedPhone,
            code: pendingCode,
            fullName: normalizedName,
          });
          window.sessionStorage.removeItem(AUTH_FLOW_STORAGE_KEY);
          setSession(verified.accessToken, verified.user);
          router.replace(getDefaultPanelPath(verified.user.roles));
          return;
        } catch {
          // If the previous OTP expired, fall through to requesting a fresh OTP automatically
        }
      }

      const res = await requestOtp({ phone: normalizedPhone });
      window.sessionStorage.setItem(
        AUTH_FLOW_STORAGE_KEY,
        JSON.stringify({
          phone: normalizedPhone,
          fullName: normalizedName,
          devCode: res.devCode ?? null,
          expiresInSeconds: res.expiresInSeconds,
          requestedAt: Date.now(),
        }),
      );
      router.push(`/auth/verify?phone=${encodeURIComponent(normalizedPhone)}`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "خطا در ثبت‌نام. لطفاً دوباره تلاش کنید.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-border/80 shadow-lg">
      <CardHeader className="space-y-3 text-right">
        <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <UserPlus className="size-6" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-xl font-extrabold">
            ثبت‌نام کاربر جدید
          </CardTitle>
          <CardDescription>
            {pendingCode
              ? "این شماره هنوز ثبت نشده است. نام خود را وارد کنید تا ثبت‌نام شما تکمیل شود."
              : "مشخصات خود را وارد کنید؛ پس از ثبت، کد تایید به‌صورت خودکار ارسال می‌شود."}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="register-fullname"
              className="text-xs font-medium text-muted-foreground"
            >
              نام و نام خانوادگی
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-fullname"
                autoFocus
                placeholder="مثلاً: علی احمدی"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11 pr-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="register-phone"
              className="text-xs font-medium text-muted-foreground"
            >
              شماره موبایل
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-phone"
                dir="ltr"
                inputMode="numeric"
                maxLength={11}
                placeholder="09123456789"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 pr-10 text-left font-mono text-base"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full gap-2"
            disabled={submitting}
          >
            {submitting
              ? "در حال پردازش..."
              : pendingCode
                ? "تکمیل ثبت‌نام و ورود به پنل"
                : "ثبت‌نام و ارسال خودکار کد تایید"}
            <ArrowLeft className="size-4" />
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border bg-muted/30 text-xs text-muted-foreground">
        <span>قبلاً ثبت‌نام کرده‌اید؟</span>
        <Link
          href="/auth/login"
          className="mr-1.5 font-bold text-primary hover:underline"
        >
          ورود به حساب
        </Link>
      </CardFooter>
    </Card>
  );
}
