"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Sparkles } from "lucide-react";

function FloatingAiButtonInner() {
  const pathname = usePathname();

  // Hide the floating button when user is already inside /ai-tutor
  if (pathname.startsWith("/ai-tutor")) {
    return null;
  }

  return (
    <Link
      href="/ai-tutor"
      aria-label="مربی هوش مصنوعی وکالین"
      className="group fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-full bg-primary px-4 py-3 text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-1 hover:bg-primary-hover hover:shadow-xl hover:shadow-primary/40 sm:right-6 sm:bottom-6"
    >
      <span className="pointer-events-none absolute inset-0 -z-1 rounded-full bg-primary/40 animate-ping [animation-duration:2.6s]" />
      <span className="relative flex size-8 items-center justify-center rounded-full bg-primary-foreground/15">
        <Bot className="size-5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
        <Sparkles className="absolute -top-1 -right-1 size-3 animate-pulse text-primary-foreground" />
      </span>
      <span className="text-xs font-bold whitespace-nowrap sm:text-sm">
        مربی هوشمند AI
      </span>
    </Link>
  );
}

export function FloatingAiButton() {
  return (
    <Suspense fallback={null}>
      <FloatingAiButtonInner />
    </Suspense>
  );
}
