import * as React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import { cn } from "@/lib/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  ariaLabel: string;
  className?: string;
}

export function Breadcrumbs({ items, ariaLabel, className }: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel} className={cn("text-sm", className)}>
      <ol className="text-dark-espresso-muted flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={`${item.label}-${index}`}
              className="inline-flex items-center gap-1.5"
            >
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="text-warm-ivory-border h-4 w-4 shrink-0"
                />
              )}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-11 items-center px-1 underline-offset-4 hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center px-1",
                    isLast && "text-dark-espresso font-medium"
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
