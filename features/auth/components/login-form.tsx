"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Phone, UserRound } from "lucide-react";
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
import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";
import { requestOtp } from "../services/auth.service";

export const AUTH_FLOW_STORAGE_KEY = "lingua_auth_flow";

export function LoginForm() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "" },
  });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDefaultPanelPath(user.roles));
    }
  }, [isLoading, user, router]);

  async function onSubmit(values: LoginFormValues) {
    try {
      const res = await requestOtp({ phone: values.phone });
      window.sessionStorage.setItem(
        AUTH_FLOW_STORAGE_KEY,
        JSON.stringify({
          phone: values.phone,
          devCode: res.devCode ?? null,
          expiresInSeconds: res.expiresInSeconds,
        }),
      );
      router.push(`/auth/verify?phone=${encodeURIComponent(values.phone)}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors?.phone?.[0]) {
          setError("phone", { message: err.errors.phone[0] });
        } else {
          setError("root", { message: err.message });
        }
      } else {
        setError("root", {
          message: "خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.",
        });
      }
    }
  }

  return (
    <Card className="w-full max-w-md border-border/80 border-t-4 border-t-primary shadow-lg">
      <CardHeader className="items-center space-y-4 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/12 text-primary shadow-2xs">
          <UserRound className="size-8" />
        </div>
        <div className="space-y-1.5">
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
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="login-phone"
              className="mb-2.5 block text-xs font-semibold text-muted-foreground"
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
            {isSubmitting ? "در حال ارسال کد تایید..." : "ادامه و دریافت کد تایید"}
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
