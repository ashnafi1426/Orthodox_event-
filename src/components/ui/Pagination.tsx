"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  previousLabel: string;
  nextLabel: string;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  previousLabel,
  nextLabel,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-center gap-2", className)}
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label={previousLabel}
        className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-sm border px-3 text-sm disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{previousLabel}</span>
      </button>

      {pages.map((page) => {
        const isCurrent = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border text-sm font-medium transition-colors",
              isCurrent
                ? "border-royal-wine bg-royal-wine text-warm-ivory"
                : "border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted bg-transparent"
            )}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label={nextLabel}
        className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-sm border px-3 text-sm disabled:pointer-events-none disabled:opacity-40"
      >
        <span className="hidden sm:inline">{nextLabel}</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
