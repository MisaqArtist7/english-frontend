import type { Metadata } from "next";
import { MusicManager } from "@/features/music/components/music-manager";

export const metadata: Metadata = {
  title: "مدیریت موسیقی و متن آهنگ (استاد) | وکالین",
};

export default function InstructorMusicPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت موسیقی و متن آهنگ</h1>
        <p className="text-sm text-muted-foreground">
          آپلود آهنگ، ثبت متن و ترجمه فارسی و انتشار در بخش موسیقی
        </p>
      </div>
      <MusicManager canDelete={false} />
    </div>
  );
}
