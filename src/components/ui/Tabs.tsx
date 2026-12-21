"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  ariaLabel: string;
  className?: string;
}

/**
 * Accessible tabs component supporting Left/Right arrow keyboard navigation.
 */
export function Tabs({ items, defaultTabId, ariaLabel, className }: TabsProps) {
  const [activeId, setActiveId] = React.useState(
    defaultTabId ?? items[0]?.id ?? ""
  );
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = React.useId();

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + direction + items.length) % items.length;
    const nextItem = items[nextIndex];
    if (nextItem) {
      setActiveId(nextItem.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="border-warm-ivory-border flex flex-wrap gap-2 border-b"
      >
        {items.map((item, index) => {
          const isSelected = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "min-h-11 cursor-pointer border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                isSelected
                  ? "border-royal-wine text-royal-wine"
                  : "text-dark-espresso-muted hover:text-dark-espresso border-transparent"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {items.map((item) => {
        const isSelected = item.id === activeId;
        return (
          <div
            key={item.id}
            id={`${baseId}-panel-${item.id}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${item.id}`}
            hidden={!isSelected}
            className="pt-6"
          >
            {isSelected && item.content}
          </div>
        );
      })}
    </div>
  );
}
