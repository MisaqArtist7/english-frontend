import type { Metadata } from "next";
import { AiTutorWorkspace } from "@/features/ai-tutor";

export const metadata: Metadata = {
  title: "مربی هوش مصنوعی (AI Tutor) | وکالین",
  description:
    "تمرین آنلاین مکالمه و Writing انگلیسی و آلمانی با مربی هوش مصنوعی وکالین و دریافت اصلاحات گرامری به فارسی.",
};

export default function AiTutorPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <AiTutorWorkspace />
    </div>
  );
}
