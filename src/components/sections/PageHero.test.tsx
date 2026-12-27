import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { StepGrid } from "@/components/ui/StepGrid";
import { PageHero } from "./PageHero";

afterEach(cleanup);

describe("PageHero", () => {
  it("shows one page title, the intro, the buttons and the photo text", () => {
    render(
      <PageHero
        eyebrow="About"
        title="Our Story"
        intro="Short intro"
        imageSrc="/images/hero.jpg"
        imageAlt="Families at a church"
      >
        <a href="#next">Next</a>
      </PageHero>
    );
    expect(
      screen.getAllByRole("heading", { level: 1, name: "Our Story" })
    ).toHaveLength(1);
    expect(screen.getByText("Short intro")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByAltText("Families at a church")).toBeInTheDocument();
  });

  it("works without a photo", () => {
    render(<PageHero title="Terms" compact />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Terms"
    );
  });
});

describe("StepGrid", () => {
  it("numbers the steps in order", () => {
    render(
      <StepGrid
        columns={4}
        items={[{ title: "Plan" }, { title: "Celebrate" }]}
      />
    );
    const steps = screen.getAllByRole("listitem");
    expect(steps.map((s) => s.textContent)).toEqual(["1Plan", "2Celebrate"]);
  });
});
