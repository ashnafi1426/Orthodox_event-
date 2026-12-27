import { Container } from "./Container";

/** Optional page text written by staff in Admin → Pages (already sanitized). */
export function CmsCopy({ html }: { html?: string }) {
  if (!html) return null;
  return (
    <section className="bg-warm-ivory-soft py-12 md:py-16">
      <Container size="narrow">
        <div
          className="prose prose-base text-dark-espresso-muted max-w-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </Container>
    </section>
  );
}
