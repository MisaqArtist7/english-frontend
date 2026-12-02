import type { Metadata } from "next";
import { DiscussionsCatalog, getDiscussions } from "@/features/discussions";

export const metadata: Metadata = {
  title: "جلسات مکالمه آزاد (Free Discussion) | آکادمی زبان",
  description:
    "رزرو آنلاین جلسات مکالمه آزاد انگلیسی و آلمانی با اساتید تاییدشده.",
};

export default async function DiscussionsPage() {
  const { data, isMock } = await getDiscussions();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <DiscussionsCatalog initialSessions={data} isMock={isMock} />
    </div>
  );
}
