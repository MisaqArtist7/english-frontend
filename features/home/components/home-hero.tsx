import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export function HomeHero() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-24 text-foreground">
      <section className="flex w-full max-w-2xl flex-col items-center gap-6 rounded-xl border border-border bg-card p-10 text-center text-card-foreground shadow-sm">
        <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          Next.js + shadcn/ui + Feature-Based Architecture
        </span>

        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {siteConfig.name}
          </h1>
          <p className="text-base text-muted-foreground">
            {siteConfig.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button>Get Started</Button>
          <Button variant="outline">Explore Features</Button>
        </div>
      </section>
    </main>
  );
}
