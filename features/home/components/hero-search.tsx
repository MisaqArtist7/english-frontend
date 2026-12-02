"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/courses?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/courses");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-lg items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm transition-all focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10"
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="دنبال چه دوره‌ای می‌گردی؟ (مثلاً: آیلتس، آلمانی A2...)"
        className="w-full bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        aria-label="جستجوی دوره"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
      >
        <Search className="size-5" />
      </button>
    </form>
  );
}
