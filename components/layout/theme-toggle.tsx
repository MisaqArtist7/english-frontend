"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const THEME_STORAGE_KEY = "lingua_theme";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      queueMicrotask(() => setIsDark(true));
    }
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem(
      THEME_STORAGE_KEY,
      nextDark ? "dark" : "light",
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="تغییر تم روشن و تاریک"
      dir="ltr"
      onClick={toggleTheme}
      className={cn(
        "relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border border-border p-1 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isDark ? "bg-primary/25" : "bg-secondary",
      )}
    >
      <span className="flex w-full items-center justify-between px-1">
        <Sun
          className={cn(
            "size-3.5 transition-opacity duration-200",
            isDark ? "text-muted-foreground opacity-50" : "text-warning opacity-100",
          )}
        />
        <Moon
          className={cn(
            "size-3.5 transition-opacity duration-200",
            isDark ? "text-primary opacity-100" : "text-muted-foreground opacity-50",
          )}
        />
      </span>

      <span
        className={cn(
          "pointer-events-none absolute top-1 left-1 flex size-6 items-center justify-center rounded-full bg-card text-foreground shadow-sm ring-1 ring-border transition-transform duration-300",
          isDark ? "translate-x-6" : "translate-x-0",
        )}
      >
        {isDark ? (
          <Moon className="size-3.5 text-primary" />
        ) : (
          <Sun className="size-3.5 text-warning" />
        )}
      </span>
    </button>
  );
}
