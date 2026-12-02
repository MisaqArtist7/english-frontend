import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-11rem)] items-center justify-center bg-accent/20 px-4 py-12 sm:px-6">
      {children}
    </div>
  );
}
