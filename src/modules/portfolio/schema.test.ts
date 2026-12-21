import { describe, expect, it } from "vitest";
import { portfolioProjectSchema } from "./schema";

const baseProject = {
  slug: "addis-teklil-celebration",
  category: "ORTHODOX_WEDDING" as const,
  translations: [
    {
      locale: "en" as const,
      title: "Addis Teklil Celebration",
      description: "A reverent wedding celebration.",
      servicesProvided: ["Full Planning"],
    },
  ],
};

describe("portfolioProjectSchema", () => {
  it("rejects PUBLISHED status when clientPermissionGranted is false", () => {
    const result = portfolioProjectSchema.safeParse({
      ...baseProject,
      status: "PUBLISHED",
      clientPermissionGranted: false,
    });

    expect(result.success).toBe(false);
  });

  it("allows PUBLISHED status when clientPermissionGranted is true", () => {
    const result = portfolioProjectSchema.safeParse({
      ...baseProject,
      status: "PUBLISHED",
      clientPermissionGranted: true,
    });

    expect(result.success).toBe(true);
  });

  it("allows DRAFT status when clientPermissionGranted is false", () => {
    const result = portfolioProjectSchema.safeParse({
      ...baseProject,
      status: "DRAFT",
      clientPermissionGranted: false,
    });

    expect(result.success).toBe(true);
  });
});
