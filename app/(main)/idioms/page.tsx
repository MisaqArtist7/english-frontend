import type { Metadata } from "next";
import { ExpressionsCatalog } from "@/features/expressions/components/expressions-catalog";
import { getExpressions } from "@/features/expressions/services/expression.service";

export const metadata: Metadata = {
  title: "اصطلاحات پرکاربرد انگلیسی و آلمانی | وکالین",
  description:
    "یادگیری پرکاربردترین اصطلاحات (Idioms) انگلیسی و آلمانی همراه با تلفظ صوتی، معنی فارسی و مثال کاربردی.",
};

export default async function IdiomsPage() {
  const { data, isMock } = await getExpressions({ type: "idiom" });

  return (
    <div className="mx-auto w-[90%] py-8">
      <ExpressionsCatalog type="idiom" items={data} isMock={isMock} />
    </div>
  );
}
