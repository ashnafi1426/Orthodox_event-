// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const actor = vi.hoisted(() => ({
  id: "u-1",
  email: "ca@example.com",
  name: "CA",
  role: "CONTENT_ADMIN",
  isActive: true,
  mustChangePassword: false,
  totpEnabled: false,
}));

const db = vi.hoisted(() => {
  const table = () => ({
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(async ({ data }) => ({ id: "new-1", ...data })),
    update: vi.fn(async ({ data }) => ({ id: "x-1", ...data })),
    upsert: vi.fn(),
    deleteMany: vi.fn(),
  });
  return {
    adminUser: table(),
    auditLog: table(),
    page: table(),
    pageTranslation: table(),
    blogPost: table(),
    blogPostTranslation: table(),
    service: table(),
    serviceTranslation: table(),
    serviceCategory: table(),
    serviceCategoryTranslation: table(),
    invitationTemplate: table(),
    invitationTemplateTranslation: table(),
    siteSetting: table(),
  };
});

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db", () => ({ db }));
vi.mock("@/modules/auth/auth", () => ({
  auth: vi.fn(async () => ({ user: actor })),
}));

import {
  deleteServiceCategoryAction,
  saveServiceAction,
  saveServiceCategoryAction,
} from "@/modules/services/actions";
import { saveInvitationTemplateAction } from "@/modules/invitations/admin-actions";
import { saveBlogPostAction, savePageAction } from "./actions";
import { redirectRulesProblem } from "./redirect-rules";

const page = { title: "", bodyHtml: "" };
const post = {
  title: "",
  excerpt: "",
  bodyHtml: "",
  seoTitle: "",
  seoDescription: "",
};
const service = {
  title: "",
  summary: "",
  descriptionHtml: "",
  inclusions: [],
  processSteps: [],
  faqs: [] as Array<{ question: string; answer: string }>,
  inquiryLabel: "",
};
const text = { title: "", description: "" };

function blog(overrides = {}) {
  return saveBlogPostAction({
    categoryId: "c-1",
    slug: "guide",
    coverImage: "",
    status: "PUBLISHED",
    kind: "GUIDE",
    translations: {
      en: { ...post, title: "Guide", bodyHtml: "<p>Text</p>" },
      am: post,
      om: post,
    },
    ...overrides,
  });
}

function saveService(overrides = {}, en = {}) {
  return saveServiceAction({
    categoryId: "c-1",
    slug: "decor",
    order: 0,
    isFeatured: false,
    heroImage: "",
    photos: [],
    status: "PUBLISHED",
    translations: {
      en: { ...service, title: "Decor", ...en },
      am: { ...service, descriptionHtml: "<p></p>" },
      om: service,
    },
    ...overrides,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  actor.role = "CONTENT_ADMIN";
  for (const table of Object.values(db))
    table.findUnique.mockResolvedValue(null);
  db.page.findFirst.mockResolvedValue(null);
  db.adminUser.findUnique.mockResolvedValue(actor);
});

describe("content administrator saves", () => {
  it("explains a used address and frees the one of a deleted item", async () => {
    db.blogPost.findUnique.mockResolvedValue({ id: "b-2", deletedAt: null });
    expect((await blog()).message).toMatch(/already uses the address/);
    db.service.findUnique.mockResolvedValue({ id: "s-2", deletedAt: null });
    expect((await saveService()).message).toMatch(/already uses the address/);
    expect(db.blogPost.create).not.toHaveBeenCalled();
    expect(db.service.create).not.toHaveBeenCalled();

    db.blogPost.findUnique.mockResolvedValue({
      id: "b-2",
      deletedAt: new Date(),
    });
    expect((await blog()).ok).toBe(true);
    expect(db.blogPost.update).toHaveBeenCalledWith({
      where: { id: "b-2" },
      data: { slug: "guide-deleted-b-2" },
    });
  });

  it("does not publish an empty page or resource that visitors cannot open", async () => {
    const empty = { en: { ...page, title: "New" }, am: page, om: page };
    const save = (status: "DRAFT" | "PUBLISHED") =>
      savePageAction({ slug: "partners", status, translations: empty });
    expect((await save("PUBLISHED")).ok).toBe(false);
    expect((await save("DRAFT")).ok).toBe(true);

    const res = await blog({
      translations: {
        en: { ...post, title: "Guide", bodyHtml: "<p></p>" },
        am: post,
        om: post,
      },
    });
    expect(res.message).toMatch(/Write the text/);
  });

  it("refuses photos from other websites, which would break the public page", async () => {
    const other = "https://example.com/a.jpg";
    expect((await blog({ coverImage: other })).ok).toBe(false);
    expect((await saveService({ heroImage: other })).ok).toBe(false);
    expect((await saveService({ heroImage: "/uploads/a.jpg" })).ok).toBe(true);
  });

  it("does not count an empty editor as a translation, and checks FAQs", async () => {
    expect((await saveService()).ok).toBe(true);
    expect(db.serviceTranslation.upsert).toHaveBeenCalledTimes(1);
    const res = await saveService(
      {},
      { faqs: [{ question: "Q", answer: "" }] }
    );
    expect(res.message).toMatch(/Question \| Answer/);
  });

  it("edits categories in three languages but keeps their address", async () => {
    db.serviceCategory.findUnique.mockResolvedValue({
      id: "c-1",
      slug: "orthodox-weddings",
      deletedAt: null,
      _count: { services: 8 },
    });
    const res = await saveServiceCategoryAction({
      id: "c-1",
      order: 2,
      image: "",
      translations: {
        en: { title: "Weddings", description: "About" },
        am: { title: "ሠርግ", description: "" },
        om: text,
      },
    });
    expect(res.ok).toBe(true);
    expect(db.serviceCategory.update).toHaveBeenCalledWith({
      where: { id: "c-1" },
      data: { order: 2, image: null },
    });
    expect(db.serviceCategoryTranslation.upsert).toHaveBeenCalledTimes(2);
    expect(db.serviceCategoryTranslation.deleteMany).toHaveBeenCalledTimes(1);

    expect((await deleteServiceCategoryAction("c-1")).message).toMatch(
      /still has 8 service/
    );
  });

  it("blocks other roles from changing categories", async () => {
    db.adminUser.findUnique.mockResolvedValue({
      ...actor,
      role: "PORTFOLIO_MANAGER",
    });
    await expect(deleteServiceCategoryAction("c-1")).rejects.toThrow();
  });

  it("explains a used template slug instead of failing", async () => {
    db.invitationTemplate.findUnique.mockResolvedValue({ id: "t-2" });
    const res = await saveInvitationTemplateAction({
      categoryId: "c-1",
      slug: "royal",
      previewImage: null,
      supportedLocales: ["en"],
      styleTags: [],
      layoutConfig: {
        version: 1,
        theme: "ivory-wine",
        layoutVariant: "editorial-framed",
        slots: {
          showNames: true,
          showDateTime: true,
          showChurch: true,
          showVenue: true,
          showMapLink: true,
          showPhotos: true,
          maxPhotos: 1,
          showMessage: true,
          showRsvpSection: true,
        },
      },
      isActive: true,
      order: 1,
      translations: { en: { ...text, title: "Royal" }, am: text, om: text },
    });
    expect(res.message).toMatch(/already uses the address "royal"/);
  });
});

describe("redirect rules", () => {
  it("accepts normal rules and refuses loops and website addresses", () => {
    const check = (...items: Array<[string, string]>) =>
      redirectRulesProblem(items.map(([from, to]) => ({ from, to })));
    expect(check(["/old", "/en/services"], ["/b", "https://a.com"])).toBeNull();
    expect(check(["/a", "/a"])).toMatch(/itself/);
    expect(check(["/a", "/b"], ["/b", "/a?x=1"])).toMatch(/itself/);
    expect(check(["/en", "/am"])).toMatch(/needed/);
    expect(check(["/admin/pages", "/en"])).toMatch(/needed/);
    expect(check(["/a", "javascript:alert(1)"])).toMatch(/must start/);
    expect(check(["/a", "//evil.com"])).toMatch(/must start/);
    expect(check(["old", "/en"])).toMatch(/must start/);
  });
});
