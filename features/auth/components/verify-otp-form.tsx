"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Copy, KeyRound, RefreshCw } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InputOtp } from "@/components/ui/input-otp";
import { ApiError } from "@/lib/api-client";
import { useAuth } from "../hooks/use-auth";
import { getDefaultPanelPath } from "../lib/role-routing";
import {
  verifyOtpSchema,
  type VerifyOtpFormValues,
} from "../schemas/auth.schema";
import { requestOtp, verifyOtp } from "../services/auth.service";
import { AUTH_FLOW_STORAGE_KEY } from "./login-form";

interface StoredAuthFlow {
  phone: string;
  fullName?: string;
  devCode?: string | null;
  expiresInSeconds?: number;
  requestedAt?: number;
}

function readStoredAuthFlow(): StoredAuthFlow | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(AUTH_FLOW_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAuthFlow;
  } catch {
    return null;
  }
}

export function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, setSession } = useAuth();

  const [stored] = useState<StoredAuthFlow | null>(() => readStoredAuthFlow());
  const phone = searchParams.get("phone") ?? stored?.phone ?? "";
  const fullName = stored?.fullName;
  const [devCode, setDevCode] = useState<string | null>(
    () => stored?.devCode ?? null,
  );
  const [cooldown, setCooldown] = useState(60);
  const [resending, setResending] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { code: "" },
  });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDefaultPanelPath(user.roles));
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!phone) {
      router.replace("/auth/login");
    }
  }, [phone, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const onSubmit = useCallback(
    async (values: VerifyOtpFormValues) => {
      if (!phone) return;
      try {
        const res = await verifyOtp({
          phone,
          code: values.code,
          fullName,
        });
        window.sessionStorage.removeItem(AUTH_FLOW_STORAGE_KEY);
        setSession(res.accessToken, res.user);
        router.replace(getDefaultPanelPath(res.user.roles));
      } catch (err) {
        if (err instanceof ApiError) {
          const needsRegistration =
            err.status === 400 &&
            (Boolean(err.errors?.fullName) ||
              err.message.toLowerCase().includes("fullname") ||
              err.message.toLowerCase().includes("full name") ||
              err.message.toLowerCase().includes("new user"));

          if (needsRegistration) {
            router.replace(
              `/auth/register?phone=${encodeURIComponent(phone)}&code=${encodeURIComponent(values.code)}`,
            );
            return;
          }
          setError("root", { message: err.message });
        } else {
          setError("root", {
            message: "خطا در تایید کد. لطفاً دوباره تلاش کنید.",
          });
        }
      }
    },
    [fullName, phone, router, setError, setSession],
  );

  async function handleResend() {
    if (!phone || cooldown > 0 || resending) return;
    clearErrors();
    setResending(true);
    try {
      const res = await requestOtp({ phone });
      setDevCode(res.devCode ?? null);
      setCooldown(60);
      window.sessionStorage.setItem(
        AUTH_FLOW_STORAGE_KEY,
        JSON.stringify({
          phone,
          fullName,
          devCode: res.devCode ?? null,
          expiresInSeconds: res.expiresInSeconds,
        }),
      );
    } catch (err) {
      setError("root", {
        message:
          err instanceof ApiError ? err.message : "خطا در ارسال مجدد کد تایید.",
      });
    } finally {
      setResending(false);
    }
  }

  async function handleCopyDevCode() {
    if (!devCode) return;
    try {
      await navigator.clipboard.writeText(devCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <Card className="w-full max-w-md border-border/80 border-t-4 border-t-primary shadow-lg">
      <CardHeader className="items-center space-y-4 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/12 text-primary shadow-2xs">
          <KeyRound className="size-8" />
        </div>
        <div className="space-y-1.5">
          <CardTitle className="text-xl font-extrabold">
            تایید کد یکبارمصرف
          </CardTitle>
          <CardDescription>
            کد ۶ رقمی ارسال‌شده به شماره{" "}
            <span className="font-mono font-bold text-foreground">{phone}</span>{" "}
            را وارد کنید. پس از تکمیل ۶ رقم به‌صورت خودکار بررسی می‌شود.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {devCode && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-info/30 bg-info/10 px-3.5 py-2.5 text-xs text-foreground">
            <span>
              کد محیط توسعه (<span className="font-mono">devCode</span>):{" "}
              <span className="font-mono font-bold select-all">{devCode}</span>
            </span>
            <button
              type="button"
              onClick={handleCopyDevCode}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-info/30 bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-success" />
                  کپی شد
                </>
              ) : (
                <>
                  <Copy className="size-3.5 text-primary" />
                  کپی
                </>
              )}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <label className="mb-3 block text-center text-xs font-semibold text-muted-foreground">
              کد تایید ۶ رقمی
            </label>
            <Controller
              control={control}
              name="code"
              render={({ field }) => (
                <InputOtp
                  length={6}
                  autoFocus
                  disabled={isSubmitting}
                  invalid={Boolean(errors.code)}
                  value={field.value}
                  onChange={(nextVal) => {
                    field.onChange(nextVal);
                    if (nextVal.length === 6 && !isSubmitting) {
                      void handleSubmit(onSubmit)();
                    }
                  }}
                />
              )}
            />
            {errors.code && (
              <p className="mt-2 text-center text-xs text-destructive">
                {errors.code.message}
              </p>
            )}
          </div>

          {errors.root && (
            <p className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
              {errors.root.message}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "در حال تایید و انتقال به پنل..." : "تایید و ورود"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-between border-t border-border bg-muted/30 text-xs text-muted-foreground">
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-1 hover:text-foreground hover:underline"
        >
          <ArrowRight className="size-3.5" />
          تغییر شماره
        </Link>

        <button
          type="button"
          disabled={cooldown > 0 || resending}
          onClick={handleResend}
          className="inline-flex items-center gap-1 font-medium text-primary disabled:text-muted-foreground"
        >
          <RefreshCw className="size-3.5" />
          {cooldown > 0 ? `ارسال مجدد تا ${cooldown} ثانیه` : "ارسال مجدد کد"}
        </button>
      </CardFooter>
    </Card>
  );
}
