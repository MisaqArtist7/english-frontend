import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, Clock, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPlacementTests } from "@/features/placement-tests";
import { LANGUAGE_LABELS } from "@/types/common";

export const metadata: Metadata = {
  title: "آزمون تعیین سطح هوشمند انگلیسی و آلمانی | آکادمی زبان",
  description:
    "تعیین سطح رایگان و آنلاین CEFR (A1 تا C2) برای زبان انگلیسی و آلمانی با نتیجه آنی.",
};

export default async function PlacementTestsPage() {
  const { data: tests, isMock } = await getPlacementTests();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <ClipboardCheck className="size-3.5" />
          تعیین سطح هوشمند CEFR
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          آزمون‌های تعیین سطح آنلاین
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          آزمون مورد نظر خود را انتخاب کنید تا در کمتر از ۱۵ دقیقه سطح دقیق شما
          از A1 تا C2 مشخص شود.
        </p>
      </div>

      {isMock && (
        <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه مطابق با{" "}
          <span className="font-mono">GET /api/v1/placement-tests</span> نمایش
          داده می‌شوند.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {tests.map((test) => (
          <Card
            key={test.id}
            className="flex flex-col justify-between border-border/80 transition-all hover:border-primary/40 hover:shadow-md"
          >
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="gap-1">
                  <Globe className="size-3 text-primary" />
                  {LANGUAGE_LABELS[test.language]}
                </Badge>
                {test.durationMinutes && (
                  <Badge variant="outline" className="gap-1">
                    <Clock className="size-3" />
                    {test.durationMinutes} دقیقه
                  </Badge>
                )}
              </div>
              <CardTitle className="text-lg font-bold">{test.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {test.description}
              </p>
            </CardContent>
            <CardFooter className="justify-between bg-muted/30">
              <span className="text-xs text-muted-foreground">
                نتیجه آنی + ثبت در کارنامه
              </span>
              <Button
                size="sm"
                render={<Link href={`/placement-tests/${test.slug}`} />}
              >
                شروع آزمون
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
