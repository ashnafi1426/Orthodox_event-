import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/modules/auth/permissions";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { DEFAULT_LAYOUT_CONFIG, getSampleInvitationData } from "./layout";
import { isValidOrderTransition } from "./workflow";

const mockTemplateFindMany = vi.fn();
const mockTemplateFindFirst = vi.fn();
const mockCategoryFindMany = vi.fn();
const mockOrderCreate = vi.fn();

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.10" }),
}));

vi.mock("@/modules/inquiries/spam", () => ({
  hashClientIp: () => "hashed-ip-inv",
  checkInquiryRateLimit: () => ({ allowed: true }),
  isSpamSubmission: () => false,
  verifyTurnstileToken: async () => true,
}));

vi.mock("@/lib/db", () => ({
  db: {
    invitationCategory: {
      findMany: (...args: unknown[]) => mockCategoryFindMany(...args),
    },
    invitationTemplate: {
      findMany: (...args: unknown[]) => mockTemplateFindMany(...args),
      findFirst: (...args: unknown[]) => mockTemplateFindFirst(...args),
    },
    invitationOrder: {
      create: (...args: unknown[]) => mockOrderCreate(...args),
    },
  },
}));

describe("InvitationRenderer snapshots across en/am/om", () => {
  it("renders consistent snapshot for English", () => {
    const { container } = render(
      <InvitationRenderer
        locale="en"
        layoutConfig={DEFAULT_LAYOUT_CONFIG}
        data={getSampleInvitationData("en", "orthodox-wedding-teklil")}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders consistent snapshot for Amharic with Ge'ez line-height", () => {
    const { container } = render(
      <InvitationRenderer
        locale="am"
        layoutConfig={{
          ...DEFAULT_LAYOUT_CONFIG,
          theme: "espresso-gold",
          layoutVariant: "ceremonial-arch",
        }}
        data={getSampleInvitationData("am", "orthodox-wedding-teklil")}
      />
    );
    const article = container.querySelector("article");
    expect(article?.getAttribute("lang")).toBe("am");
    expect(article?.className).toContain("leading-[1.8]");
    expect(container.textContent).toContain("ዳዊት እና ሳራ");
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders consistent snapshot for Afaan Oromoo", () => {
    const { container } = render(
      <InvitationRenderer
        locale="om"
        layoutConfig={{
          ...DEFAULT_LAYOUT_CONFIG,
          theme: "wine-ivory",
          layoutVariant: "editorial-framed",
        }}
        data={getSampleInvitationData("om", "baptism-christening")}
      />
    );
    const article = container.querySelector("article");
    expect(article?.getAttribute("lang")).toBe("om");
    expect(container.textContent).toContain(
      "Daawit".replace("Daawit", "Saamu'eel")
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe("Public template visibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("filters out inactive and soft-deleted templates on list and detail", async () => {
    mockTemplateFindMany.mockResolvedValue([]);
    mockTemplateFindFirst.mockResolvedValue(null);

    const { getPublicInvitationTemplates, getPublicInvitationTemplateBySlug } =
      await import("./public");

    await getPublicInvitationTemplates({ locale: "en" });
    expect(mockTemplateFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          isActive: true,
          deletedAt: null,
        }),
      })
    );

    const missing = await getPublicInvitationTemplateBySlug(
      "inactive-template",
      "en"
    );
    expect(missing).toBeNull();
    expect(mockTemplateFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          slug: "inactive-template",
          isActive: true,
          deletedAt: null,
        }),
      })
    );
  });
});

describe("Invitation order creation & workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates an InvitationOrder with NEW status and attached files", async () => {
    mockTemplateFindFirst.mockResolvedValue({
      id: "tpl_1",
      slug: "teklil-royal-ivory",
      translations: [{ locale: "en", title: "Teklil Royal Ivory Suite" }],
    });
    mockOrderCreate.mockResolvedValue({ id: "ord_123" });

    const { createInvitationOrderAction } = await import("./actions");
    const result = await createInvitationOrderAction({
      templateId: "tpl_1",
      clientName: "አበበ ጌታቸው",
      email: "abebe@example.com",
      phone: "+251911223344",
      eventDate: "2027-03-27",
      preferredLocales: ["am", "en"],
      customizationNotes: "Include Teklil ceremony details.",
      attachedFiles: [
        {
          url: "/uploads/sample.jpg",
          fileName: "couple.jpg",
          mimeType: "image/jpeg",
          size: 12345,
        },
      ],
      locale: "am",
      honeypot: "",
      formStartedAt: Date.now() - 10_000,
      turnstileToken: "ok",
    });

    expect(result.ok).toBe(true);
    expect(result.orderId).toBe("ord_123");
    expect(mockOrderCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          clientName: "አበበ ጌታቸው",
          status: "NEW",
          preferredLocales: ["am", "en"],
        }),
      })
    );
  });

  it("enforces role permissions and valid order status transitions", () => {
    expect(
      can({ role: "CONTENT_ADMIN" }, "update", "invitation_templates")
    ).toBe(true);
    expect(can({ role: "CONTENT_ADMIN" }, "update", "invitation_orders")).toBe(
      false
    );
    expect(
      can({ role: "INQUIRY_MANAGER" }, "update", "invitation_orders")
    ).toBe(true);
    expect(
      can({ role: "INQUIRY_MANAGER" }, "update", "invitation_templates")
    ).toBe(false);
    expect(can({ role: "PORTFOLIO_MANAGER" }, "read", "invitations")).toBe(
      false
    );

    expect(isValidOrderTransition("NEW", "IN_DESIGN")).toBe(true);
    expect(isValidOrderTransition("NEW", "DELIVERED")).toBe(false);
    expect(isValidOrderTransition("PROOF_SENT", "APPROVED")).toBe(true);
  });
});
