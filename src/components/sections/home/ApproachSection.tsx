import { Section } from "@/components/ui/Section";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface ApproachStep {
  number: string;
  title: string;
  description: string;
}

export interface ApproachSectionProps {
  eyebrow: string;
  heading: string;
  steps: ApproachStep[];
}

export function ApproachSection({
  eyebrow,
  heading,
  steps,
}: ApproachSectionProps) {
  return (
    <Section eyebrow={eyebrow} heading={heading} tone="dark">
      <ScrollReveal>
        <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
          {steps.map((step) => (
            <li
              key={step.number}
              className="border-antique-gold/60 space-y-2.5 border-t pt-4"
            >
              <span className="text-antique-gold block font-mono text-xs font-medium tracking-wider">
                {step.number}
              </span>
              <h3 className="text-warm-ivory text-lg font-medium">
                {step.title}
              </h3>
              <p className="text-warm-ivory-muted text-sm leading-relaxed">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </ScrollReveal>
    </Section>
  );
}
