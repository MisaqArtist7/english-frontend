import type { Metadata } from "next";
import { ExpressionsCatalog } from "@/features/expressions/components/expressions-catalog";
import { getExpressions } from "@/features/expressions/services/expression.service";

export const metadata: Metadata = {
  title: "اصطلاحات و عبارات پرکاربرد (Idioms & Chunks) | وکالین",
  description:
    "یادگیری پرکاربردترین اصطلاحات و عبارات آماده مکالمه (Idioms & Chunks) انگلیسی و آلمانی همراه با تلفظ صوتی، معنی فارسی و مثال کاربردی.",
};

export default async function IdiomsPage() {
  const { data, isMock } = await getExpressions({ type: "idiom" });

  return (
    <div className="mx-auto w-[90%] py-8">
      <ExpressionsCatalog type="idiom" items={data} isMock={isMock} />
    </div>
  );
}
