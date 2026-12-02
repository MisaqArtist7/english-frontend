"use client";

import { useState, type FormEvent } from "react";
import {
  BookOpen,
  Headphones,
  MessageSquare,
  PlusCircle,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import { createDiscussion } from "@/features/discussions/services/discussion.client";
import { createLiveClass } from "@/features/live-classes/services/live-class.client";
import { createPodcast } from "@/features/podcasts/services/podcast.client";
import { ApiError, apiRequest } from "@/lib/api-client";

type InstructorTab = "course" | "live_class" | "discussion" | "podcast";

export function InstructorPanel() {
  const { token } = useAuth();
  const [tab, setTab] = useState<InstructorTab>("course");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Course form
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseLanguage, setCourseLanguage] = useState<"english" | "german">(
    "english",
  );
  const [courseLevel, setCourseLevel] = useState("B1");
  const [coursePrice, setCoursePrice] = useState("1500000");
  const [courseDiscountPrice, setCourseDiscountPrice] = useState("");
  const [courseBonus, setCourseBonus] = useState("1");
  const [courseDescription, setCourseDescription] = useState("");

  // Live class form
  const [lcTitle, setLcTitle] = useState("");
  const [lcSlug, setLcSlug] = useState("");
  const [lcType, setLcType] = useState<"group" | "private">("group");
  const [lcSchedule, setLcSchedule] = useState(
    "شنبه و سه‌شنبه ساعت ۱۹:۰۰ تا ۲۰:۳۰",
  );
  const [lcMeetingUrl, setLcMeetingUrl] = useState("");
  const [lcPrice, setLcPrice] = useState("2900000");

  // Discussion form
  const [discTopic, setDiscTopic] = useState("");
  const [discQuestions, setDiscQuestions] = useState("");
  const [discMeetingUrl, setDiscMeetingUrl] = useState("");
  const [discCapacity, setDiscCapacity] = useState("8");

  // Podcast form
  const [podTitle, setPodTitle] = useState("");
  const [podSlug, setPodSlug] = useState("");
  const [podAudioUrl, setPodAudioUrl] = useState("");
  const [podTranscription, setPodTranscription] = useState("");

  async function handleCreateCourse(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!token) {
      setFeedback("برای ایجاد دوره ابتدا با حساب استاد یا ادمین وارد شوید.");
      return;
    }
    setBusy(true);
    try {
      await apiRequest("/courses", {
        method: "POST",
        token,
        body: {
          title: courseTitle,
          slug: courseSlug,
          description: courseDescription,
          thumbnailUrl: "/images/course-ielts.jpg",
          language: courseLanguage,
          level: courseLevel,
          price: Number(coursePrice),
          discountPrice: courseDiscountPrice
            ? Number(courseDiscountPrice)
            : undefined,
          freeDiscussionBonus: Number(courseBonus) || 0,
        },
      });
      setFeedback("دوره جدید با موفقیت ایجاد شد.");
      setCourseTitle("");
      setCourseSlug("");
      setCourseDescription("");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در ایجاد دوره جدید.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateLiveClass(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!token) {
      setFeedback("برای ایجاد کلاس آنلاین ابتدا با حساب استاد وارد شوید.");
      return;
    }
    setBusy(true);
    try {
      await createLiveClass(token, {
        title: lcTitle,
        slug: lcSlug,
        classType: lcType,
        language: "english",
        level: "B2",
        maxCapacity: lcType === "private" ? 1 : 10,
        totalSessions: 12,
        scheduleDescription: lcSchedule,
        startsAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        endsAt: new Date(Date.now() + 45 * 86400000).toISOString(),
        meetingUrl: lcMeetingUrl,
        price: Number(lcPrice),
      });
      setFeedback("کلاس آنلاین با موفقیت ثبت شد.");
      setLcTitle("");
      setLcSlug("");
      setLcMeetingUrl("");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در ثبت کلاس آنلاین.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateDiscussion(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!token) {
      setFeedback("برای زمان‌بندی جلسه ابتدا با حساب استاد وارد شوید.");
      return;
    }
    setBusy(true);
    try {
      await createDiscussion(token, {
        topic: discTopic,
        questions: discQuestions
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        startAt: new Date(Date.now() + 3 * 86400000).toISOString(),
        durationMinutes: 60,
        maxCapacity: Number(discCapacity) || 8,
        meetingUrl: discMeetingUrl,
        language: "english",
        level: "B1",
      });
      setFeedback("جلسه Free Discussion با موفقیت زمان‌بندی شد.");
      setDiscTopic("");
      setDiscQuestions("");
      setDiscMeetingUrl("");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در زمان‌بندی جلسه.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCreatePodcast(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!token) {
      setFeedback("برای انتشار پادکست ابتدا با حساب استاد یا ادمین وارد شوید.");
      return;
    }
    setBusy(true);
    try {
      await createPodcast(token, {
        title: podTitle,
        slug: podSlug,
        audioUrl: podAudioUrl,
        transcription: podTranscription,
        language: "english",
        level: "B1",
        status: "published",
      });
      setFeedback("اپیزود پادکست با موفقیت منتشر شد.");
      setPodTitle("");
      setPodSlug("");
      setPodAudioUrl("");
      setPodTranscription("");
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در انتشار پادکست.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">پنل استاد (Instructor Studio)</h1>
        <p className="text-sm text-muted-foreground">
          ساخت و مدیریت دوره‌های ضبط‌شده، کلاس‌های زنده، جلسات Free Discussion و
          پادکست‌های آموزشی
        </p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2">
        {(
          [
            { id: "course", label: "ساخت دوره ضبط‌شده", icon: BookOpen },
            { id: "live_class", label: "ساخت کلاس آنلاین", icon: Video },
            { id: "discussion", label: "زمان‌بندی Free Discussion", icon: MessageSquare },
            { id: "podcast", label: "انتشار پادکست", icon: Headphones },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              size="sm"
              variant={tab === item.id ? "default" : "ghost"}
              onClick={() => setTab(item.id)}
              className="gap-1.5"
            >
              <Icon className="size-4" />
              {item.label}
            </Button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      {tab === "course" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PlusCircle className="size-4 text-primary" />
              ایجاد دوره ویدیویی جدید (`POST /api/v1/courses`)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    عنوان دوره
                  </label>
                  <Input
                    required
                    placeholder="مسترکلاس Writing آیلتس"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نامک (Slug)
                  </label>
                  <Input
                    required
                    dir="ltr"
                    placeholder="ielts-writing-master"
                    value={courseSlug}
                    onChange={(e) => setCourseSlug(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    زبان
                  </label>
                  <select
                    value={courseLanguage}
                    onChange={(e) =>
                      setCourseLanguage(e.target.value as "english" | "german")
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="english">انگلیسی</option>
                    <option value="german">آلمانی</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    سطح CEFR
                  </label>
                  <select
                    value={courseLevel}
                    onChange={(e) => setCourseLevel(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm"
                  >
                    {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    قیمت اصلی (تومان)
                  </label>
                  <Input
                    type="number"
                    required
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    قیمت با تخفیف (اختیاری)
                  </label>
                  <Input
                    type="number"
                    value={courseDiscountPrice}
                    onChange={(e) => setCourseDiscountPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  اعتبار هدیه Free Discussion (`freeDiscussionBonus`)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={courseBonus}
                  onChange={(e) => setCourseBonus(e.target.value)}
                  className="max-w-44"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  توضیحات دوره
                </label>
                <textarea
                  required
                  rows={4}
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <Button type="submit" disabled={busy}>
                {busy ? "در حال ذخیره..." : "ثبت دوره جدید"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "live_class" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              ایجاد کلاس آنلاین جدید (`POST /api/v1/live-classes`)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateLiveClass} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  required
                  placeholder="عنوان کلاس آنلاین"
                  value={lcTitle}
                  onChange={(e) => setLcTitle(e.target.value)}
                />
                <Input
                  required
                  dir="ltr"
                  placeholder="ielts-live-spring"
                  value={lcSlug}
                  onChange={(e) => setLcSlug(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <select
                  value={lcType}
                  onChange={(e) =>
                    setLcType(e.target.value as "group" | "private")
                  }
                  className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="group">گروهی (Group)</option>
                  <option value="private">خصوصی (Private)</option>
                </select>
                <Input
                  required
                  placeholder="برنامه هفتگی"
                  value={lcSchedule}
                  onChange={(e) => setLcSchedule(e.target.value)}
                />
                <Input
                  required
                  type="number"
                  placeholder="قیمت (تومان)"
                  value={lcPrice}
                  onChange={(e) => setLcPrice(e.target.value)}
                />
              </div>
              <Input
                required
                dir="ltr"
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                value={lcMeetingUrl}
                onChange={(e) => setLcMeetingUrl(e.target.value)}
                className="font-mono text-xs"
              />
              <Button type="submit" disabled={busy}>
                {busy ? "در حال ثبت..." : "ایجاد کلاس آنلاین"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "discussion" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              زمان‌بندی جلسه مکالمه آزاد (`POST /api/v1/discussions`)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateDiscussion} className="space-y-4">
              <Input
                required
                dir="ltr"
                placeholder="Topic (e.g. Travel Stories & Cultural Differences)"
                value={discTopic}
                onChange={(e) => setDiscTopic(e.target.value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  required
                  dir="ltr"
                  placeholder="https://meet.google.com/abc-defg-hij"
                  value={discMeetingUrl}
                  onChange={(e) => setDiscMeetingUrl(e.target.value)}
                  className="font-mono text-xs"
                />
                <Input
                  required
                  type="number"
                  min={2}
                  max={20}
                  placeholder="حداکثر ظرفیت"
                  value={discCapacity}
                  onChange={(e) => setDiscCapacity(e.target.value)}
                />
              </div>
              <textarea
                rows={4}
                dir="ltr"
                placeholder="سوالات جلسه (هر سوال در یک خط)"
                value={discQuestions}
                onChange={(e) => setDiscQuestions(e.target.value)}
                className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
              />
              <Button type="submit" disabled={busy}>
                {busy ? "در حال ثبت..." : "ثبت جلسه Free Discussion"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "podcast" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              انتشار اپیزود پادکست (`POST /api/v1/podcasts`)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreatePodcast} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  required
                  placeholder="عنوان اپیزود پادکست"
                  value={podTitle}
                  onChange={(e) => setPodTitle(e.target.value)}
                />
                <Input
                  required
                  dir="ltr"
                  placeholder="english-idioms-ep-3"
                  value={podSlug}
                  onChange={(e) => setPodSlug(e.target.value)}
                  className="font-mono"
                />
              </div>
              <Input
                required
                dir="ltr"
                placeholder="https://cdn.example.com/podcast-ep3.mp3"
                value={podAudioUrl}
                onChange={(e) => setPodAudioUrl(e.target.value)}
                className="font-mono text-xs"
              />
              <textarea
                required
                rows={5}
                dir="ltr"
                placeholder="Full SEO transcription..."
                value={podTranscription}
                onChange={(e) => setPodTranscription(e.target.value)}
                className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
              />
              <Button type="submit" disabled={busy}>
                {busy ? "در حال انتشار..." : "انتشار پادکست"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
