"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function BlackHoleIcon() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="size-7 animate-[spin_12s_linear_infinite] transition-transform duration-500 group-hover:scale-110"
      aria-hidden="true"
    >
      {/* Outer swirling accretion arcs */}
      <path
        d="M18 4C25.732 4 32 10.268 32 18C32 22.1 30.24 25.79 27.43 28.35"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M18 32C10.268 32 4 25.732 4 18C4 13.9 5.76 10.21 8.57 7.65"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Mid spiral arms */}
      <path
        d="M18 8.5C23.247 8.5 27.5 12.753 27.5 18C27.5 20.6 26.45 22.96 24.75 24.67"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M18 27.5C12.753 27.5 8.5 23.247 8.5 18C8.5 15.4 9.55 13.04 11.25 11.33"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.8"
      />
      {/* Event horizon ring */}
      <circle
        cx="18"
        cy="18"
        r="5.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* Singularity core */}
      <circle cx="18" cy="18" r="2.6" fill="currentColor" />
    </svg>
  );
}

function FloatingAiButtonInner() {
  const pathname = usePathname();

  if (pathname.startsWith("/ai-tutor")) {
    return null;
  }

  return (
    <Link
      href="/ai-tutor"
      aria-label="مربی هوشمند AI وکالین"
      className="group fixed right-5 bottom-5 z-50 flex h-14 items-center rounded-full bg-primary p-3 text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl hover:shadow-primary/40 sm:right-6 sm:bottom-6"
    >
      <span className="pointer-events-none absolute inset-0 -z-1 rounded-full bg-primary/35 animate-ping [animation-duration:2.8s]" />

      <span className="flex size-8 shrink-0 items-center justify-center">
        <BlackHoleIcon />
      </span>

      <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold opacity-0 transition-all duration-300 ease-out group-hover:max-w-44 group-hover:pr-2.5 group-hover:pl-1.5 group-hover:opacity-100 sm:text-sm">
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
