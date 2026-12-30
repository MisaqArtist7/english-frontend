import type { Metadata } from "next";
import { BooksCatalog } from "@/features/books/components/books-catalog";
import { getBooks } from "@/features/books/services/book.service";

export const metadata: Metadata = {
  title: "دانلود کتاب‌های انگلیسی و آلمانی | وکالین",
  description:
    "دانلود رایگان کتاب‌های داستان، گرامر، واژگان و آیلتس انگلیسی و آلمانی در سطوح A1 تا C2.",
};

export default async function BooksPage() {
  const { data, isMock } = await getBooks();

  return (
    <div className="mx-auto w-[90%] py-8">
      <BooksCatalog books={data} isMock={isMock} />
    </div>
  );
}
