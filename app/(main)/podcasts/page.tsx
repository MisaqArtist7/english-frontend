import type { Metadata } from "next";
import { getPodcasts, PodcastsCatalog } from "@/features/podcasts";

export const metadata: Metadata = {
  title: "پادکست‌های آموزشی انگلیسی و آلمانی | وکالین",
  description:
    "گوش دادن به پادکست‌های آموزشی زبان انگلیسی و آلمانی همراه با متن کامل (Transcription).",
};

export default async function PodcastsPage() {
  const { data, isMock } = await getPodcasts();

  return (
    <div className="mx-auto w-[90%] py-8">
      <PodcastsCatalog podcasts={data} isMock={isMock} />
    </div>
  );
}
