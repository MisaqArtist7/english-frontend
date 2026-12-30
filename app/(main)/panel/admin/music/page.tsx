import type { Metadata } from "next";
import { MusicManager } from "@/features/music/components/music-manager";

export const metadata: Metadata = {
  title: "مدیریت موسیقی و متن آهنگ (ادمین) | وکالین",
};

export default function AdminMusicPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت موسیقی و متن آهنگ</h1>
        <p className="text-sm text-muted-foreground">
          آپلود آهنگ، کاور آلبوم، ثبت متن و ترجمه خط‌به‌خط، انتشار یا حذف
        </p>
      </div>
      <MusicManager canDelete />
    </div>
  );
}
