import { Container } from "@/components/ui/Container";
import { CurveEdge } from "@/components/ui/CurveEdge";
import { Skeleton } from "@/components/ui/Skeleton";

export default function SiteLoading() {
  return (
    <div
      className="bg-ivory min-h-[75vh]"
      aria-busy="true"
      aria-label="Loading"
    >
      {/* Hero Banner Skeleton matching PageHero */}
      <section className="bg-espresso relative overflow-hidden pt-16 pb-24 md:pt-20 md:pb-32">
        <Container className="space-y-4">
          <Skeleton className="bg-gold/25 h-3 w-32 rounded-full" />
          <Skeleton className="bg-ivory/20 h-10 w-80 max-w-full rounded-lg md:h-12" />
          <Skeleton className="bg-ivory/15 h-4 w-[520px] max-w-full rounded-md" />
          <Skeleton className="bg-ivory/15 h-4 w-96 max-w-full rounded-md" />
          <div className="flex flex-wrap gap-3 pt-3">
            <Skeleton className="bg-wine/50 h-11 w-44 rounded-sm" />
            <Skeleton className="bg-ivory/15 h-11 w-40 rounded-sm" />
          </div>
        </Container>
        <CurveEdge className="text-ivory" />
      </section>

      {/* Editorial Content & Cards Skeleton */}
      <Container className="py-14 md:py-20">
        <div className="mb-10 space-y-3">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-8 w-64 max-w-full rounded-lg" />
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="border-espresso/12 overflow-hidden rounded-2xl border bg-white/80 p-4 shadow-xs"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-xl" />
              <div className="mt-4 space-y-2.5">
                <Skeleton className="h-5 w-2/3 rounded-md" />
                <Skeleton className="h-3.5 w-full rounded-md" />
                <Skeleton className="h-3.5 w-4/5 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
