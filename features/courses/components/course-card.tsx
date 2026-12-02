import Link from "next/link";
import { BookOpen, Globe, GraduationCap, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatToman } from "@/lib/api-client";
import { LANGUAGE_LABELS } from "@/types/common";
import type { CourseSummary } from "../types/course.types";

export function CourseCard({ course }: { course: CourseSummary }) {
  const hasDiscount = course.discountPercent > 0;

  return (
    <Card className="flex h-full flex-col justify-between overflow-hidden pt-0 transition-shadow hover:shadow-md">
      <div>
        <div className="relative flex h-36 items-end justify-between border-b border-border bg-accent/60 p-4">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="default" className="gap-1">
              <Globe className="size-3" />
              {LANGUAGE_LABELS[course.language]}
            </Badge>
            <Badge variant="secondary" className="font-mono">
              {course.level}
            </Badge>
          </div>

          {hasDiscount && (
            <Badge className="bg-success text-success-foreground">
              {course.discountPercent}٪ تخفیف
            </Badge>
          )}

          <BookOpen className="pointer-events-none absolute top-4 left-4 size-12 text-primary/15" />
        </div>

        <CardHeader className="pt-4">
          <CardTitle className="line-clamp-2 text-base leading-snug">
            {course.title}
          </CardTitle>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GraduationCap className="size-3.5 text-primary" />
            <span>{course.instructor.user.fullName}</span>
            <span>•</span>
            <PlayCircle className="size-3.5" />
            <span>{course.lessonsCount} جلسه</span>
          </p>
        </CardHeader>

        <CardContent className="pt-2">
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {course.description}
          </p>
        </CardContent>
      </div>

      <CardFooter className="items-center justify-between gap-2">
        <div className="flex flex-col">
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              {formatToman(course.price)}
            </span>
          )}
          <span className="text-sm font-bold text-foreground">
            {formatToman(course.finalPrice)}
          </span>
        </div>

        <Button
          size="sm"
          render={<Link href={`/courses/${course.slug}`} />}
        >
          مشاهده دوره
        </Button>
      </CardFooter>
    </Card>
  );
}
