import type { Metadata } from "next";
import { getInstructors, InstructorsCatalog } from "@/features/instructors";

export const metadata: Metadata = {
  title: "اساتید زبان انگلیسی و آلمانی | آکادمی زبان",
  description:
    "لیست اساتید تاییدشده زبان انگلیسی و آلمانی به همراه سوابق تدریس و مدارک بین‌المللی.",
};

export default async function InstructorsPage() {
  const { data, isMock } = await getInstructors();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <InstructorsCatalog instructors={data} isMock={isMock} />
    </div>
  );
}
