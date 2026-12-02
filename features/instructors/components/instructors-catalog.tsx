"use client";

import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LANGUAGE_LABELS, type Language } from "@/types/common";
import type { InstructorProfile } from "../types/instructor.types";
import { InstructorCard } from "./instructor-card";

const FILTER_OPTIONS: { value: "all" | Language; label: string }[] = [
  { value: "all", label: "همه زبان‌ها" },
  { value: "english", label: LANGUAGE_LABELS.english },
  { value: "german", label: LANGUAGE_LABELS.german },
];

export function InstructorsCatalog({
  instructors,
  isMock,
}: {
  instructors: InstructorProfile[];
  isMock: boolean;
}) {
  const [selectedLanguage, setSelectedLanguage] = useState<"all" | Language>(
    "all",
  );

  const filtered = useMemo(() => {
    if (selectedLanguage === "all") return instructors;
    return instructors.filter((inst) =>
      inst.languages.includes(selectedLanguage),
    );
  }, [instructors, selectedLanguage]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Users className="size-3.5" />
            اساتید تاییدشده آکادمی
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            اساتید زبان انگلیسی و آلمانی
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            تمامی اساتید پس از بررسی مدارک بین‌المللی و مصاحبه تخصصی توسط تیم
            آموزش تایید می‌شوند.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={selectedLanguage === opt.value ? "default" : "outline"}
              onClick={() => setSelectedLanguage(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {isMock && (
        <div className="rounded-xl border border-info/30 bg-info/10 px-4 py-3 text-xs text-foreground">
          در حال نمایش داده‌های نمونه مطابق با قرارداد API (با اجرای بکند روی{" "}
          <span className="font-mono">GET /api/v1/instructors</span> داده‌های
          واقعی بارگذاری می‌شوند).
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          استادی با این فیلتر پیدا نشد.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((instructor) => (
            <InstructorCard key={instructor.id} instructor={instructor} />
          ))}
        </div>
      )}
    </div>
  );
}
