import type { Metadata } from "next";
import { MusicCatalog } from "@/features/music/components/music-catalog";
import { getSongs } from "@/features/music/services/song.service";

export const metadata: Metadata = {
  title: "یادگیری زبان با موسیقی و متن آهنگ | وکالین",
  description:
    "گوش دادن به آهنگ‌های انگلیسی و آلمانی همراه با متن کامل (Lyrics)، ترجمه فارسی و بازی جای خالی.",
};

export default async function MusicPage() {
  const { data, isMock } = await getSongs();

  return (
    <div className="mx-auto w-[90%] py-8">
      <MusicCatalog songs={data} isMock={isMock} />
    </div>
  );
}
