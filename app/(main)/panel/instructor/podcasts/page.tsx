import type { Metadata } from "next";
import { PodcastManager } from "@/features/podcasts/components/podcast-manager";

export const metadata: Metadata = {
  title: "مدیریت پادکست‌ها (استاد) | وکالین",
};

export default function InstructorPodcastsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت پادکست‌ها</h1>
        <p className="text-sm text-muted-foreground">
          افزودن اپیزود جدید، ویرایش متن و تنظیمات سئو و انتشار پادکست‌ها
        </p>
      </div>
      <PodcastManager canDelete={false} />
    </div>
  );
}
