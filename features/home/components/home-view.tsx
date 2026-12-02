import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { FeatureSummary } from "../types";

const ARCHITECTURE_HIGHLIGHTS: FeatureSummary[] = [
  {
    id: "root-structure",
    title: "Root-Level Structure",
    description:
      "No src/ directory — app, features, components, hooks, lib, and types live directly at the project root.",
    badge: "Next.js App Router",
  },
  {
    id: "feature-based",
    title: "Feature-Based Modules",
    description:
      "Each domain lives under features/<feature> with its own components, hooks, services, types, and barrel export.",
    badge: "Scalable",
  },
  {
    id: "semantic-tokens",
    title: "Semantic Color Tokens",
    description:
      "All colors are driven by CSS variables in app/globals.css with zero hardcoded color values in components.",
    badge: "shadcn/ui",
  },
];

export function HomeView() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-16 text-foreground">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
        <section className="flex flex-col items-start gap-4">
          <Badge variant="secondary">Ready to build</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            English Platform Frontend
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Configured with the latest Next.js, shadcn/ui, CSS-variable design
            tokens, and a clean feature-based architecture at the root level.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button>Get Started</Button>
            <Button variant="outline">Explore Features</Button>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {ARCHITECTURE_HIGHLIGHTS.map((item) => (
            <Card key={item.id}>
              <CardHeader className="gap-2">
                <Badge variant="outline" className="w-fit">
                  {item.badge}
                </Badge>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </section>
      </div>
    </main>
  );
}
