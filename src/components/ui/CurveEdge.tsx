import { cn } from "@/lib/cn";

/**
 * Soft wave at the bottom of a dark banner. The text colour must match the
 * background of the section that follows.
 */
export function CurveEdge({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className={cn(
        "text-warm-ivory-soft pointer-events-none absolute inset-x-0 -bottom-px z-10 h-8 w-full md:h-16 lg:h-20",
        className
      )}
    >
      <path
        fill="currentColor"
        d="M0 90V34C210 2 480-6 760 20s480 62 680 40v30Z"
      />
    </svg>
  );
}
