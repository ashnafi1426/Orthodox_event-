import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MobileMenu } from "./MobileMenu";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: () => (key: string) => key,
}));

vi.mock("@/modules/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn() }),
}));

const navItems = [
  { key: "home", href: "/", label: "Home" },
  { key: "about", href: "/about", label: "About Us" },
  { key: "contact", href: "/contact", label: "Contact Us" },
];

describe("MobileMenu keyboard behavior", () => {
  it("focuses close button on open, traps Tab/Shift+Tab, and closes on Escape restoring focus", async () => {
    const user = userEvent.setup();

    function TestHarness() {
      const [open, setOpen] = React.useState(false);
      const triggerRef = React.useRef<HTMLButtonElement>(null);

      return (
        <div>
          <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>
            Open Menu
          </button>
          <MobileMenu
            open={open}
            onClose={() => setOpen(false)}
            navItems={navItems}
            consultationLabel="Request a Consultation"
            closeMenuLabel="Close navigation menu"
            triggerRef={triggerRef}
          />
        </div>
      );
    }

    render(<TestHarness />);

    const openBtn = screen.getByRole("button", { name: "Open Menu" });
    await user.click(openBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", {
      name: "Close navigation menu",
    });
    expect(closeBtn).toHaveFocus();

    const consultationLink = screen.getByRole("link", {
      name: "Request a Consultation",
    });
    expect(consultationLink).toBeInTheDocument();

    // Shift+Tab from first focusable element inside drawer wraps to last (consultationLink)
    const firstFocusable = dialog.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled])"
    )[0];
    firstFocusable?.focus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(consultationLink).toHaveFocus();

    // Tab from last focusable element wraps back to first
    await user.keyboard("{Tab}");
    expect(firstFocusable).toHaveFocus();

    // Escape closes the drawer and restores focus to trigger
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(openBtn).toHaveFocus();
  });
});
