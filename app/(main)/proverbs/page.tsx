import type { Metadata } from "next";
import { ExpressionsCatalog } from "@/features/expressions/components/expressions-catalog";
import { getExpressions } from "@/features/expressions/services/expression.service";

export const metadata: Metadata = {
  title: "ضرب‌المثل‌های پرکاربرد انگلیسی و آلمانی با معادل فارسی | وکالین",
  description:
    "مجموعه ضرب‌المثل‌های کاربردی انگلیسی و آلمانی (Proverbs) با معادل فارسی دقیق، تلفظ صوتی و مثال.",
};

export default async function ProverbsPage() {
  const { data, isMock } = await getExpressions({ type: "proverb" });

  return (
    <div className="mx-auto w-[90%] py-8">
      <ExpressionsCatalog type="proverb" items={data} isMock={isMock} />
    </div>
  );
}
