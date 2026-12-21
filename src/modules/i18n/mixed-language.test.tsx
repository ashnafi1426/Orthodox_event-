import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { getLocalized } from "./localized";

describe("Mixed-language UTF-8 support (Ge'ez + Latin + Afaan Oromo)", () => {
  it("preserves Amharic 'አበበ ጌታቸው' and Afaan Oromo 'Barnoota' through form input, DB/JSON roundtrip, and rendered output", async () => {
    const user = userEvent.setup();
    const amharicName = "አበበ ጌታቸው";
    const oromoTopic = "Barnoota";

    render(
      <form>
        <FormField id="guest-name" label="Guest Name">
          {(props) => <Input {...props} />}
        </FormField>
        <FormField id="topic" label="Topic">
          {(props) => <Input {...props} />}
        </FormField>
      </form>
    );

    const nameInput = screen.getByLabelText("Guest Name") as HTMLInputElement;
    const topicInput = screen.getByLabelText("Topic") as HTMLInputElement;

    await user.type(nameInput, amharicName);
    await user.type(topicInput, oromoTopic);

    expect(nameInput.value).toBe(amharicName);
    expect(topicInput.value).toBe(oromoTopic);

    // Simulate DB JSON persistence roundtrip
    const dbPayload = JSON.stringify({
      en: { summary: `Guest ${nameInput.value} — ${topicInput.value}` },
      am: { summary: `እንግዳ ${nameInput.value}` },
      om: { summary: `Keessummaa ${nameInput.value} — ${topicInput.value}` },
    });
    const parsed = JSON.parse(dbPayload) as Record<
      "en" | "am" | "om",
      { summary: string }
    >;

    const resolvedEn = getLocalized(parsed, "en");
    const resolvedOm = getLocalized(parsed, "om");

    const { container } = render(
      <div>
        <p data-testid="mixed-en">{resolvedEn.value?.summary}</p>
        <p data-testid="mixed-om">{resolvedOm.value?.summary}</p>
      </div>
    );

    expect(
      container.querySelector('[data-testid="mixed-en"]')?.textContent
    ).toBe("Guest አበበ ጌታቸው — Barnoota");
    expect(
      container.querySelector('[data-testid="mixed-om"]')?.textContent
    ).toBe("Keessummaa አበበ ጌታቸው — Barnoota");
  });
});
