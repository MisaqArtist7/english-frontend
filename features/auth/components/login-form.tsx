"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Phone, ShieldCheck } from "lucide-react";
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
import { requestOtp } from "../services/auth.service";

const PHONE_REGEX = /^09\d{9}$/;
export const AUTH_FLOW_STORAGE_KEY = "lingua_auth_flow";

export function LoginForm() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [phone, setPhone] = useState("");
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

    const normalized = phone.trim();
    if (!PHONE_REGEX.test(normalized)) {
      setError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود (مثال: 09123456789)");
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestOtp({ phone: normalized });
      window.sessionStorage.setItem(
        AUTH_FLOW_STORAGE_KEY,
        JSON.stringify({
          phone: normalized,
          devCode: res.devCode ?? null,
          expiresInSeconds: res.expiresInSeconds,
          requestedAt: Date.now(),
        }),
      );
      router.push(`/auth/verify?phone=${encodeURIComponent(normalized)}`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-border/80 shadow-lg">
      <CardHeader className="space-y-3 text-right">
        <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck className="size-6" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-xl font-extrabold">
            ورود به حساب کاربری
          </CardTitle>
          <CardDescription>
            شماره موبایل خود را وارد کنید تا کد تایید پیامکی به‌صورت خودکار ارسال
            شود.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="login-phone"
              className="text-xs font-medium text-muted-foreground"
            >
              شماره موبایل
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-phone"
                dir="ltr"
                inputMode="numeric"
                maxLength={11}
                autoFocus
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
            {submitting ? "در حال ارسال کد تایید..." : "ادامه و دریافت کد تایید"}
            <ArrowLeft className="size-4" />
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border bg-muted/30 text-xs text-muted-foreground">
        <span>حساب کاربری ندارید؟</span>
        <Link
          href="/auth/register"
          className="mr-1.5 font-bold text-primary hover:underline"
        >
          ثبت‌نام کاربر جدید
        </Link>
      </CardFooter>
    </Card>
  );
}
