import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Section } from "@/components/ui/Section";

export function FaqSection({
  eyebrow,
  heading,
  items,
}: {
  eyebrow: string;
  heading: string;
  items: AccordionItem[];
}) {
  return (
    <Section
      eyebrow={eyebrow}
      heading={heading}
      tone="soft"
      containerSize="narrow"
    >
      <ScrollReveal>
        <Accordion items={items} />
      </ScrollReveal>
    </Section>
  );
}
