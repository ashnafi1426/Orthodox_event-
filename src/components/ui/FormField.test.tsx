import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FormField } from "./FormField";
import { Input } from "./Input";

describe("FormField", () => {
  it("associates label, hint, and input via htmlFor and aria-describedby", () => {
    render(
      <FormField
        id="email"
        label="Email Address"
        hint="We never share your email."
        required
      >
        {(props) => <Input {...props} type="email" />}
      </FormField>
    );

    const input = screen.getByLabelText(/Email Address/);
    expect(input).toHaveAttribute("id", "email");
    expect(input).toHaveAttribute("aria-describedby", "email-hint");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("renders error alert and sets aria-invalid when error is present", () => {
    render(
      <FormField
        id="phone"
        label="Phone"
        hint="Include country code."
        error="Phone number is required"
      >
        {(props) => <Input {...props} />}
      </FormField>
    );

    const input = screen.getByLabelText("Phone");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "phone-hint phone-error");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Phone number is required"
    );
  });
});
