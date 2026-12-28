import type { Metadata } from "next";
import { PodcastManager } from "@/features/podcasts/components/podcast-manager";

export const metadata: Metadata = {
  title: "مدیریت پادکست‌ها (ادمین) | وکالین",
};

export default function AdminPodcastsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت پادکست‌ها</h1>
        <p className="text-sm text-muted-foreground">
          افزودن اپیزود جدید، ویرایش متن و تنظیمات سئو، انتشار یا حذف پادکست‌ها
        </p>
      </div>
      <PodcastManager canDelete />
    </div>
  );
}
