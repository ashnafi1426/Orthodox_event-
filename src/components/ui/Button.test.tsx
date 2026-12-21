import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";

describe("Button", () => {
  it("renders primary wine variant by default with >=44px min-height class", () => {
    render(<Button>Request a Consultation</Button>);
    const btn = screen.getByRole("button", { name: "Request a Consultation" });
    expect(btn).toHaveClass("bg-royal-wine");
    expect(btn).toHaveClass("min-h-11");
  });

  it("renders secondary outline and gold variants", () => {
    const { rerender } = render(<Button variant="secondary">Outline</Button>);
    expect(screen.getByRole("button", { name: "Outline" })).toHaveClass(
      "border-royal-wine"
    );

    rerender(<Button variant="gold">Gold Accent</Button>);
    expect(screen.getByRole("button", { name: "Gold Accent" })).toHaveClass(
      "bg-antique-gold"
    );
  });

  it("handles click events and respects disabled state", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Submit</Button>);

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Submit
      </Button>
    );
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
