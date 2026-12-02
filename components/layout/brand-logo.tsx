import { cn } from "@/lib/utils";

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 select-none",
        className,
      )}
    >
      <span className="relative flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="size-6"
          aria-hidden="true"
        >
          {/* Speech bubble outline */}
          <path
            d="M7 10.5C7 7.46243 9.46243 5 12.5 5H23.5C26.5376 5 29 7.46243 29 10.5V20.5C29 23.5376 26.5376 26 23.5 26H16.5L10.5 30.5V26H12.5C9.46243 26 7 23.5376 7 20.5V10.5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
            opacity="0.35"
          />
          {/* Stylized soundwave forming a subtle V for Vocalin */}
          <rect x="11.5" y="13" width="2.6" height="6" rx="1.3" fill="currentColor" />
          <rect x="16.7" y="10" width="2.6" height="12" rx="1.3" fill="currentColor" />
          <rect x="21.9" y="12" width="2.6" height="8" rx="1.3" fill="currentColor" />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span className="text-lg font-black tracking-tight text-foreground">
          وُکا<span className="text-primary">لین</span>
        </span>
        {!compact && (
          <span
            dir="ltr"
            className="mt-0.5 font-mono text-[10px] font-semibold tracking-[0.22em] text-muted-foreground uppercase"
          >
            VOCALIN
          </span>
        )}
      </span>
    </span>
  );
}
