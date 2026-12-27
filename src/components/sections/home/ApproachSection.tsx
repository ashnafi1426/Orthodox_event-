import {
  CalendarDays,
  CheckCircle2,
  Handshake,
  MessagesSquare,
  Palette,
  Sparkles,
} from "lucide-react";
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

const STEP_ICONS = [
  MessagesSquare,
  Palette,
  CalendarDays,
  Handshake,
  Sparkles,
  CheckCircle2,
];

export function ApproachSection({
  eyebrow,
  heading,
  steps,
}: ApproachSectionProps) {
  return (
    <Section eyebrow={eyebrow} heading={heading} tone="soft">
      <ScrollReveal>
        <ol className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length]!;
            return (
              <li key={step.number} className="flex items-start gap-5">
                <span className="bg-royal-wine-tint text-wine flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl">
                  <Icon className="h-7 w-7" strokeWidth={1.6} aria-hidden />
                </span>
                <div>
                  <p className="text-wine text-xs font-semibold tracking-wider">
                    {step.number}
                  </p>
                  <h3 className="text-espresso mt-0.5 text-2xl">
                    {step.title}
                  </h3>
                  <p className="text-espresso/75 mt-1.5 text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </ScrollReveal>
    </Section>
  );
}
