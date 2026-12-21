"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface AccordionItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  className?: string;
}

/**
 * Accessible FAQ accordion with >=44px triggers and proper ARIA expansion attributes.
 */
export function Accordion({
  items,
  allowMultiple = false,
  className,
}: AccordionProps) {
  const [openIds, setOpenIds] = React.useState<string[]>([]);
  const baseId = React.useId();

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (isOpen) {
        return prev.filter((item) => item !== id);
      }
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  return (
    <div
      className={cn(
        "divide-warm-ivory-border border-warm-ivory-border divide-y border-y",
        className
      )}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const buttonId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="text-dark-espresso hover:text-royal-wine flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 py-4 text-left font-medium transition-colors"
              >
                <span className="text-base sm:text-lg">{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "text-royal-wine h-5 w-5 shrink-0 transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="text-dark-espresso-muted pb-5 text-sm sm:text-base"
            >
              {isOpen && item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
