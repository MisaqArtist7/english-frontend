import Image from "next/image";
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
    <Card className="group flex h-full flex-col justify-between overflow-hidden border-border/80 pt-0 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div>
        <div className="relative aspect-16/10 w-full overflow-hidden border-b border-border bg-accent/50">
          {course.thumbnailUrl ? (
            <Image
              src={course.thumbnailUrl}
              alt={course.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BookOpen className="size-12 text-primary/25" />
            </div>
          )}

          <div className="absolute top-3 right-3 flex flex-wrap gap-1.5">
            <Badge className="gap-1 bg-card/90 text-foreground shadow-xs backdrop-blur-sm">
              <Globe className="size-3 text-primary" />
              {LANGUAGE_LABELS[course.language]}
            </Badge>
            <Badge
              variant="secondary"
              className="bg-card/90 font-mono text-foreground shadow-xs backdrop-blur-sm"
            >
              {course.level}
            </Badge>
          </div>

          {hasDiscount && (
            <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground shadow-xs">
              {course.discountPercent}٪ تخفیف
            </Badge>
          )}
        </div>

        <CardHeader className="pt-4">
          <CardTitle className="line-clamp-2 text-base font-bold leading-snug transition-colors group-hover:text-primary">
            <Link href={`/courses/${course.slug}`}>{course.title}</Link>
          </CardTitle>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GraduationCap className="size-3.5 text-primary" />
            <span>{course.instructor.user.fullName}</span>
            <span>•</span>
            <PlayCircle className="size-3.5" />
            <span>{course.lessonsCount} جلسه</span>
          </p>
        </CardHeader>

        <CardContent className="pt-1">
          <p className="line-clamp-2 text-xs leading-6 text-muted-foreground sm:text-sm">
            {course.description}
          </p>
        </CardContent>
      </div>

      <CardFooter className="items-center justify-between gap-2 bg-muted/30">
        <div className="flex flex-col">
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              {formatToman(course.price)}
            </span>
          )}
          <span className="text-sm font-extrabold text-primary">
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
