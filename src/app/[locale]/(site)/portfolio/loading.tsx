import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function PortfolioLoading() {
  return (
    <section className="bg-warm-ivory-soft py-16 md:py-24">
      <Container>
        <Skeleton className="mb-4 h-4 w-32" />
        <Skeleton className="mb-10 h-12 w-72" />
        <div className="mb-10 flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-11 w-36" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/3] w-full" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
