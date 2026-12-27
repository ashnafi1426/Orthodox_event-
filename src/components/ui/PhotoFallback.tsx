import { cn } from "@/lib/cn";

/** Quiet brand panel shown while a photo has not been uploaded yet. */
export function PhotoFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-espresso text-gold flex h-full w-full flex-col items-center justify-center gap-3",
        className
      )}
    >
      <span className="bg-gold/60 h-px w-10" />
      <span className="font-heading text-lg tracking-[0.2em] uppercase">
        SEPHÉLIA
      </span>
      <span className="bg-gold/60 h-px w-10" />
    </div>
  );
}
