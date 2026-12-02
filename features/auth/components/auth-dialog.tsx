"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, Phone, ShieldCheck, User } from "lucide-react";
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
import { ApiError } from "@/lib/api-client";
import { useAuth } from "../hooks/use-auth";
import { requestOtp, verifyOtp } from "../services/auth.service";

type Step = "phone" | "otp";

const PHONE_REGEX = /^09\d{9}$/;

export function AuthDialog() {
  const { setSession } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  function resetState() {
    setStep("phone");
    setCode("");
    setFullName("");
    setDevCode(null);
    setError(null);
  }

  async function handleRequestOtp(e: FormEvent) {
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
      setDevCode(res.devCode ?? null);
      setCooldown(60);
      setStep("otp");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          "بکند در دسترس نیست. پس از اجرای سرور بکند می‌توانید مستقیم وارد شوید.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (code.trim().length < 6) {
      setError("کد تایید ۶ رقمی را کامل وارد کنید.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyOtp({
        phone: phone.trim(),
        code: code.trim(),
        fullName: fullName.trim() || undefined,
      });
      setSession(res.accessToken, res.user);
      setOpen(false);
      resetState();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("خطایی در تایید کد رخ داد.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) resetState();
      }}
    >
      <DialogTrigger render={<Button size="sm" />}>ورود / ثبت‌نام</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-right">
          <div className="mb-1 inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="size-5" />
          </div>
          <DialogTitle>
            {step === "phone" ? "ورود یا عضویت با شماره موبایل" : "تایید کد یکبارمصرف"}
          </DialogTitle>
          <DialogDescription>
            {step === "phone"
              ? "شماره موبایل خود را وارد کنید تا کد تایید پیامکی برای شما ارسال شود."
              : `کد تایید به شماره ${phone} ارسال شد.`}
          </DialogDescription>
        </DialogHeader>

        {step === "phone" ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="auth-phone"
                className="text-xs font-medium text-muted-foreground"
              >
                شماره موبایل
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="auth-phone"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={11}
                  placeholder="09123456789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pr-9 text-left font-mono"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "در حال ارسال کد..." : "دریافت کد تایید"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {devCode && (
              <div className="rounded-lg border border-info/30 bg-info/10 px-3 py-2 text-xs text-foreground">
                کد محیط توسعه (<span className="font-mono">devCode</span>):{" "}
                <span className="font-mono font-semibold">{devCode}</span>
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="auth-code"
                className="text-xs font-medium text-muted-foreground"
              >
                کد تایید ۶ رقمی
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="auth-code"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="pr-9 text-left font-mono tracking-widest"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="auth-fullname"
                className="text-xs font-medium text-muted-foreground"
              >
                نام و نام خانوادگی (فقط برای کاربران جدید)
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="auth-fullname"
                  placeholder="مثلاً: علی احمدی"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pr-9"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-2">
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "در حال بررسی..." : "تایید و ورود"}
              </Button>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <button
                  type="button"
                  onClick={() => setStep("phone")}
                  className="hover:text-foreground hover:underline"
                >
                  تغییر شماره موبایل
                </button>
                <span>
                  {cooldown > 0
                    ? `ارسال مجدد تا ${cooldown} ثانیه`
                    : "آماده ارسال مجدد"}
                </span>
              </div>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
