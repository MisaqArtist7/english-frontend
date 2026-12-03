"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

interface InputOtpProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
}

export function InputOtp({
  length = 6,
  value,
  onChange,
  disabled = false,
  invalid = false,
  autoFocus = false,
}: InputOtpProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  function focusIndex(idx: number) {
    const clamped = Math.max(0, Math.min(length - 1, idx));
    inputsRef.current[clamped]?.focus();
  }

  function handleChange(idx: number, raw: string) {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[idx] = "";
      onChange(next.join(""));
      return;
    }

    // Handle multi-digit input (e.g. mobile autofill)
    if (cleaned.length > 1) {
      const merged = cleaned.slice(0, length);
      onChange(merged);
      focusIndex(Math.min(merged.length, length - 1));
      return;
    }

    const next = [...digits];
    next[idx] = cleaned[0];
    onChange(next.join(""));
    if (idx < length - 1) {
      focusIndex(idx + 1);
    }
  }

  function handleKeyDown(idx: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = "";
        onChange(next.join(""));
      } else if (idx > 0) {
        const next = [...digits];
        next[idx - 1] = "";
        onChange(next.join(""));
        focusIndex(idx - 1);
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      focusIndex(idx - 1);
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      e.preventDefault();
      focusIndex(idx + 1);
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    focusIndex(Math.min(pasted.length, length - 1));
  }

  return (
    <div
      dir="ltr"
      className="flex items-center justify-center gap-2 sm:gap-2.5"
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={length}
          autoFocus={autoFocus && idx === 0}
          disabled={disabled}
          value={digit}
          aria-label={`رقم ${idx + 1} کد تایید`}
          aria-invalid={invalid}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          className={cn(
            "flex size-12 items-center justify-center rounded-xl border bg-card text-center font-mono text-xl font-bold text-foreground shadow-2xs transition-all outline-none sm:size-13",
            "focus:border-primary focus:ring-3 focus:ring-primary/20",
            digit ? "border-primary/60 bg-primary/5" : "border-input",
            invalid && "border-destructive ring-2 ring-destructive/20",
            disabled && "cursor-not-allowed opacity-50",
          )}
        />
      ))}
    </div>
  );
}
