import type * as React from "react";
import { cn } from "@/lib/cn";

export interface StepGridItem {
  title: string;
  description?: string;
}

const COLUMN_CLASSES: Record<4 | 5 | 6, string> = {
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

/** Centred row of steps, each with a round number badge above its title. */
export function StepGrid({
  items,
  columns,
  tone = "light",
  titleAs: TitleTag = "h3",
}: {
  items: StepGridItem[];
  columns: 4 | 5 | 6;
  tone?: "light" | "dark";
  titleAs?: "h2" | "h3" | "p";
}): React.ReactElement {
  const isDark = tone === "dark";
  return (
    <ol
      className={cn(
        "grid gap-x-4 gap-y-10 text-center lg:gap-8",
        items.some((item) => item.description)
          ? "grid-cols-1 sm:grid-cols-2"
          : "grid-cols-2 sm:grid-cols-3",
        COLUMN_CLASSES[columns]
      )}
    >
      {items.map((item, idx) => (
        <li key={item.title} className="flex flex-col items-center">
          <span
            className={cn(
              "font-heading flex h-16 w-16 items-center justify-center rounded-full text-2xl font-semibold lining-nums",
              isDark
                ? "bg-ivory/10 text-gold ring-gold/40 ring-1"
                : "bg-royal-wine-tint text-wine"
            )}
          >
            {idx + 1}
          </span>
          <TitleTag
            className={cn(
              "font-heading mt-5 text-xl leading-snug font-semibold",
              isDark ? "text-ivory" : "text-espresso"
            )}
          >
            {item.title}
          </TitleTag>
          {item.description && (
            <p
              className={cn(
                "mt-2 text-sm leading-relaxed",
                isDark ? "text-ivory/80" : "text-espresso/75"
              )}
            >
              {item.description}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
