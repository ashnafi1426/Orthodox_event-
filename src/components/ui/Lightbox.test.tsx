import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Lightbox } from "./Lightbox";

const sampleImages = [
  { src: "/uploads/one.jpg", alt: "First photo", caption: "Caption one" },
  { src: "/uploads/two.jpg", alt: "Second photo", caption: "Caption two" },
];

describe("Lightbox keyboard navigation", () => {
  it("opens on click, navigates with ArrowRight/ArrowLeft, and closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <Lightbox
        images={sampleImages}
        previousLabel="Previous"
        nextLabel="Next"
        closeLabel="Close"
      />
    );

    await user.click(screen.getByRole("button", { name: "First photo" }));
    expect(
      screen.getByRole("dialog", { name: "First photo" })
    ).toBeInTheDocument();
    expect(screen.getByText("Caption one")).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(
      screen.getByRole("dialog", { name: "Second photo" })
    ).toBeInTheDocument();
    expect(screen.getByText("Caption two")).toBeInTheDocument();

    await user.keyboard("{ArrowLeft}");
    expect(
      screen.getByRole("dialog", { name: "First photo" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
