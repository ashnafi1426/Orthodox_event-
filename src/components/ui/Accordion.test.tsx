import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Accordion } from "./Accordion";

const items = [
  { id: "1", question: "First Question", answer: "First Answer" },
  { id: "2", question: "Second Question", answer: "Second Answer" },
];

describe("Accordion", () => {
  it("expands and collapses items on click with proper aria-expanded", async () => {
    const user = userEvent.setup();
    render(<Accordion items={items} />);

    const firstBtn = screen.getByRole("button", { name: "First Question" });
    const secondBtn = screen.getByRole("button", { name: "Second Question" });

    expect(firstBtn).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("First Answer")).not.toBeInTheDocument();

    await user.click(firstBtn);
    expect(firstBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("First Answer")).toBeInTheDocument();

    await user.click(secondBtn);
    expect(firstBtn).toHaveAttribute("aria-expanded", "false");
    expect(secondBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByText("First Answer")).not.toBeInTheDocument();
    expect(screen.getByText("Second Answer")).toBeInTheDocument();
  });
});
