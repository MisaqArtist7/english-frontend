import Link from "next/link";
import { Award, BadgeCheck, Briefcase, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LANGUAGE_LABELS } from "@/types/common";
import type { InstructorProfile } from "../types/instructor.types";

function getInitials(fullName: string) {
  return fullName
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join(" ");
}

export function InstructorCard({
  instructor,
}: {
  instructor: InstructorProfile;
}) {
  return (
    <Card className="flex h-full flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <CardHeader className="gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-base font-bold text-primary">
              {getInitials(instructor.user.fullName)}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5">
                <CardTitle className="truncate text-base">
                  {instructor.user.fullName}
                </CardTitle>
                {instructor.isVerified && (
                  <BadgeCheck
                    className="size-4 shrink-0 text-success"
                    aria-label="استاد تاییدشده"
                  />
                )}
              </div>
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {instructor.headline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {instructor.languages.map((lang) => (
              <Badge key={lang} variant="secondary" className="gap-1">
                <Globe className="size-3" />
                {LANGUAGE_LABELS[lang]}
              </Badge>
            ))}
            <Badge variant="outline" className="gap-1">
              <Briefcase className="size-3" />
              {instructor.experienceYears} سال سابقه
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-2">
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {instructor.bio}
          </p>

          {instructor.certificates && instructor.certificates.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Award className="size-3.5 text-primary" />
              {instructor.certificates.map((cert) => (
                <Badge key={cert} variant="outline" className="font-mono text-[11px]">
                  {cert}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="justify-between">
        <span className="text-xs text-muted-foreground">
          {instructor.age ? `${instructor.age} ساله` : "استاد تاییدشده"}
        </span>
        <Button
          variant="outline"
          size="sm"
          render={<Link href={`/instructors/${instructor.slug}`} />}
        >
          مشاهده پروفایل
        </Button>
      </CardFooter>
    </Card>
  );
}
