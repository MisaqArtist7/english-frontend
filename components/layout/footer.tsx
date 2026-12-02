import Link from "next/link";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "./brand-logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Link href="/" aria-label="وکالین">
            <BrandLogo compact />
          </Link>
          <p>پلتفرم آموزش زبان انگلیسی و آلمانی با اساتید تاییدشده</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {siteConfig.navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
