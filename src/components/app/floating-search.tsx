"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { usePathname } from "next/navigation";

export function FloatingSearch() {
  const pathname = usePathname();

  if (pathname === "/search") {
    return null;
  }

  return (
    <div className="sticky top-28 z-20 mt-4 flex lg:top-6 lg:justify-end">
      <Link
        href="/search"
        className="surface glass-line flex w-full items-center gap-3 rounded-[24px] px-4 py-3 text-sm text-muted-foreground transition hover:text-foreground lg:max-w-md"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft text-soft-foreground">
          <Search className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground">Global search</p>
          <p className="truncate text-xs">
            Founders, startups, internships, students, events
          </p>
        </div>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
