import type { Metadata } from "next";
import { getLiveClasses, LiveClassesCatalog } from "@/features/live-classes";

export const metadata: Metadata = {
  title: "کلاس‌های آنلاین گروهی و خصوصی | آکادمی زبان",
  description:
    "ثبت‌نام در کلاس‌های زنده آنلاین انگلیسی و آلمانی با ظرفیت محدود و اساتید تاییدشده.",
};

export default async function LiveClassesPage() {
  const { data, isMock } = await getLiveClasses();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <LiveClassesCatalog classes={data} isMock={isMock} />
    </div>
  );
}
