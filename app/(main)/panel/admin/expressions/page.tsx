import type { Metadata } from "next";
import { ExpressionManager } from "@/features/expressions/components/expression-manager";

export const metadata: Metadata = {
  title: "مدیریت اصطلاحات و ضرب‌المثل‌ها (ادمین) | وکالین",
};

export default function AdminExpressionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">
          مدیریت اصطلاحات و ضرب‌المثل‌ها
        </h1>
        <p className="text-sm text-muted-foreground">
          افزودن، ویرایش، انتشار و حذف اصطلاحات (Idioms) و ضرب‌المثل‌ها
          (Proverbs)
        </p>
      </div>
      <ExpressionManager canDelete />
    </div>
  );
}
