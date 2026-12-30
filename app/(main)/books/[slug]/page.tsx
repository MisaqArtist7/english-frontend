import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookDetailView } from "@/features/books/components/book-detail-view";
import { getBookBySlug, getBooks } from "@/features/books/services/book.service";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getBookBySlug(slug);
  if (!data) return { title: "کتاب یافت نشد | وکالین" };

  return {
    title: data.metaTitle ?? `دانلود کتاب ${data.title} | وکالین`,
    description:
      data.metaDescription ??
      data.description?.slice(0, 160) ??
      `دانلود رایگان کتاب ${data.title} سطح ${data.level}`,
  };
}

async function BookDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const [{ data: book }, { data: allBooks }] = await Promise.all([
    getBookBySlug(slug),
    getBooks(),
  ]);

  if (!book) notFound();

  const relatedBooks = allBooks
    .filter((b) => b.id !== book.id)
    .sort((a, b) => {
      const aScore =
        (a.language === book.language ? 2 : 0) +
        (a.level === book.level ? 1 : 0);
      const bScore =
        (b.language === book.language ? 2 : 0) +
        (b.level === book.level ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  return <BookDetailView book={book} relatedBooks={relatedBooks} />;
}

export default function BookDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-[90%] py-8">
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-3xl border border-border bg-muted/40" />
        }
      >
        <BookDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
