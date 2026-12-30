"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  Download,
  FileText,
  Globe,
  Headphones,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommentsSection } from "@/features/comments";
import { LANGUAGE_LABELS } from "@/types/common";
import { trackBookDownload } from "../services/book.client";
import {
  BOOK_CATEGORY_LABELS,
  type BookCategory,
  type BookItem,
} from "../types/book.types";

export function BookDetailView({
  book,
  relatedBooks,
}: {
  book: BookItem;
  relatedBooks: BookItem[];
}) {
  const [downloadsCount, setDownloadsCount] = useState(book.downloadsCount);
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      const res = await trackBookDownload(book.id);
      setDownloadsCount(res.downloadsCount);
      window.open(res.fileUrl || book.fileUrl, "_blank", "noopener,noreferrer");
    } catch {
      window.open(book.fileUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Button
          variant="outline"
          size="sm"
          render={<Link href="/books" />}
          className="h-8 gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold"
        >
          <ArrowRight className="size-3.5" />
          بازگشت به کتابخانه
        </Button>

        <nav className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
          <Link href="/books" className="hover:text-primary">
            کتابخانه
          </Link>
          <span>/</span>
          <span>{LANGUAGE_LABELS[book.language]}</span>
          <span>/</span>
          <span className="font-bold text-foreground">{book.title}</span>
        </nav>
      </div>

      {/* Hero Card */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-l from-primary/10 via-primary/5 to-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          {/* Cover */}
          <div className="relative h-64 w-44 shrink-0 self-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/25 via-primary/10 to-muted shadow-md md:self-auto">
            {book.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={book.coverImageUrl}
                alt={book.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-primary">
                <BookMarked className="size-12" />
                <span className="text-xs font-bold">
                  {BOOK_CATEGORY_LABELS[book.category as BookCategory] ?? "کتاب"}
                </span>
              </div>
            )}
            <span className="absolute top-3 right-3 rounded-lg bg-primary px-2.5 py-0.5 font-mono text-xs font-bold text-primary-foreground shadow-sm">
              {book.level}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1 rounded-full">
                <Globe className="size-3 text-primary" />
                {LANGUAGE_LABELS[book.language]}
              </Badge>
              <Badge variant="outline" className="rounded-full font-mono">
                سطح {book.level}
              </Badge>
              <Badge variant="outline" className="rounded-full">
                {BOOK_CATEGORY_LABELS[book.category as BookCategory] ??
                  book.category}
              </Badge>
            </div>

            <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              {book.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              {book.author && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <User className="size-3.5 text-primary" />
                  نویسنده: {book.author}
                </span>
              )}
              {book.pagesCount && (
                <span className="inline-flex items-center gap-1">
                  <FileText className="size-3.5 text-primary/80" />
                  {book.pagesCount} صفحه
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Download className="size-3.5 text-primary/80" />
                {downloadsCount} دانلود
              </span>
            </div>

            {book.description && (
              <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                {book.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                size="lg"
                disabled={downloading}
                onClick={handleDownload}
                className="gap-2 rounded-full px-6 shadow-md shadow-primary/25"
              >
                <Download className="size-4" />
                {downloading ? "در حال آماده‌سازی..." : "دانلود رایگان فایل کتاب"}
              </Button>
            </div>

            {book.audioUrl && (
              <div className="rounded-2xl border border-primary/20 bg-card p-3.5 shadow-2xs">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-primary">
                  <Headphones className="size-4" />
                  نسخه صوتی کتاب (Audiobook)
                </p>
                <audio controls src={book.audioUrl} className="h-9 w-full" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-foreground">
            کتاب‌های مشابه
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {relatedBooks.map((item) => (
              <Link
                key={item.id}
                href={`/books/${item.slug}`}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-all hover:border-primary/40 hover:shadow-xs"
              >
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary">
                  {item.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.coverImageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <BookMarked className="size-6" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="line-clamp-1 text-sm font-bold group-hover:text-primary">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    سطح {item.level} • {LANGUAGE_LABELS[item.language]}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CommentsSection commentableType="book" commentableId={book.id} />
    </div>
  );
}
