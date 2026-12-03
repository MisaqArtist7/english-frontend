"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Phone, User, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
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
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schema";
import { requestOtp, verifyOtp } from "../services/auth.service";
import { AUTH_FLOW_STORAGE_KEY } from "./login-form";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, setSession } = useAuth();

  const initialPhone = searchParams.get("phone") ?? "";
  const pendingCode = searchParams.get("code") ?? "";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phone: initialPhone,
    },
  });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDefaultPanelPath(user.roles));
    }
  }, [isLoading, user, router]);

  async function onSubmit(values: RegisterFormValues) {
    try {
      // If redirected from /auth/verify with an unconsumed valid OTP, complete verification directly!
      if (pendingCode.length === 6 && values.phone === initialPhone) {
        try {
          const verified = await verifyOtp({
            phone: values.phone,
            code: pendingCode,
            fullName: values.fullName,
          });
          window.sessionStorage.removeItem(AUTH_FLOW_STORAGE_KEY);
          setSession(verified.accessToken, verified.user);
          router.replace(getDefaultPanelPath(verified.user.roles));
          return;
        } catch {
          // If the previous OTP expired, fall through to requesting a fresh OTP automatically
        }
      }

      const res = await requestOtp({ phone: values.phone });
      window.sessionStorage.setItem(
        AUTH_FLOW_STORAGE_KEY,
        JSON.stringify({
          phone: values.phone,
          fullName: values.fullName,
          devCode: res.devCode ?? null,
          expiresInSeconds: res.expiresInSeconds,
        }),
      );
      router.push(`/auth/verify?phone=${encodeURIComponent(values.phone)}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors?.phone?.[0]) {
          setError("phone", { message: err.errors.phone[0] });
        } else if (err.errors?.fullName?.[0]) {
          setError("fullName", { message: err.errors.fullName[0] });
        } else {
          setError("root", { message: err.message });
        }
      } else {
        setError("root", {
          message: "خطا در ثبت‌نام. لطفاً دوباره تلاش کنید.",
        });
      }
    }
  }

  return (
    <Card className="w-full max-w-md border-border/80 border-t-4 border-t-primary shadow-lg">
      <CardHeader className="items-center space-y-4 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/12 text-primary shadow-2xs">
          <UserPlus className="size-8" />
        </div>
        <div className="space-y-1.5">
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
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="register-fullname"
              className="mb-2.5 block text-xs font-semibold text-muted-foreground"
            >
              نام و نام خانوادگی
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-fullname"
                autoFocus
                placeholder="مثلاً: علی احمدی"
                aria-invalid={Boolean(errors.fullName)}
                {...register("fullName")}
                className="h-11 pr-10"
              />
            </div>
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-phone"
              className="mb-2.5 block text-xs font-semibold text-muted-foreground"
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
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
                className="h-11 pr-10 text-left font-mono text-base"
              />
            </div>
            {errors.phone && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.phone.message}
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
            className="w-full gap-2"
            disabled={isSubmitting}
          >
            {isSubmitting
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
