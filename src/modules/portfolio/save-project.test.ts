// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const actor = vi.hoisted(() => ({
  id: "u-1",
  email: "pm@example.com",
  name: "PM",
  role: "PORTFOLIO_MANAGER",
  isActive: true,
  mustChangePassword: false,
  totpEnabled: false,
}));

const db = vi.hoisted(() => {
  const mock = {
    adminUser: { findUnique: vi.fn() },
    auditLog: { create: vi.fn() },
    mediaAsset: { findMany: vi.fn(), updateMany: vi.fn() },
    portfolioProject: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    projectTranslation: { upsert: vi.fn(), deleteMany: vi.fn() },
    projectMedia: { deleteMany: vi.fn(), createMany: vi.fn() },
    $transaction: vi.fn(),
  };
  mock.$transaction.mockImplementation((run: (tx: typeof mock) => unknown) =>
    run(mock)
  );
  return mock;
});

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db", () => ({ db }));
vi.mock("@/modules/auth/auth", () => ({
  auth: vi.fn(async () => ({ user: actor })),
}));

import { setMediaApprovalAction } from "@/modules/media/actions";
import { savePortfolioProjectAction } from "./actions";
import { parseProjectListFilters } from "./admin-list";

type SaveInput = Parameters<typeof savePortfolioProjectAction>[0];

const empty = {
  title: "",
  descriptionHtml: "",
  concept: "",
  servicesProvided: [] as string[],
};

function project(overrides: Partial<SaveInput> = {}): SaveInput {
  return {
    slug: "addis-teklil",
    category: "ORTHODOX_WEDDING",
    eventDate: "2026-01-20",
    location: "Addis Ababa",
    status: "PUBLISHED",
    isFeatured: false,
    clientPermissionGranted: true,
    permissionNote: "Signed letter",
    mediaIds: ["m-1", "m-2"],
    translations: {
      en: { ...empty, title: "Addis Teklil", servicesProvided: ["Decor"] },
      am: empty,
      om: empty,
    },
    ...overrides,
  } as SaveInput;
}

describe("saving a portfolio project", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    actor.role = "PORTFOLIO_MANAGER";
    db.adminUser.findUnique.mockResolvedValue(actor);
    db.portfolioProject.findUnique.mockResolvedValue(null);
    db.portfolioProject.create.mockImplementation(async ({ data }) => ({
      id: "p-1",
      ...data,
    }));
    db.mediaAsset.findMany.mockResolvedValue([
      { id: "m-1", clientApproved: true },
      { id: "m-2", clientApproved: true },
    ]);
  });

  it("publishes with its files in order when every file is approved", async () => {
    const res = await savePortfolioProjectAction(
      project({ mediaIds: ["m-2", "m-1", "m-2"] })
    );
    expect(res.ok).toBe(true);
    expect(db.portfolioProject.create.mock.calls[0]![0].data.status).toBe(
      "PUBLISHED"
    );
    expect(db.projectMedia.createMany.mock.calls[0]![0].data).toEqual([
      { projectId: "p-1", mediaId: "m-2", order: 0 },
      { projectId: "p-1", mediaId: "m-1", order: 1 },
    ]);
  });

  it("refuses to publish while one file has no client permission", async () => {
    db.mediaAsset.findMany.mockResolvedValue([
      { id: "m-1", clientApproved: true },
      { id: "m-2", clientApproved: false },
    ]);
    const res = await savePortfolioProjectAction(project());
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/1 photo.*client permission/);
    expect(db.portfolioProject.create).not.toHaveBeenCalled();

    const draft = await savePortfolioProjectAction(
      project({ status: "DRAFT" })
    );
    expect(draft.ok).toBe(true);
  });

  it("refuses deleted files, bad dates and a slug that is already used", async () => {
    expect(
      (await savePortfolioProjectAction(project({ eventDate: "not-a-date" })))
        .message
    ).toMatch(/valid event date/);

    db.portfolioProject.findUnique.mockResolvedValueOnce({
      id: "p-2",
      slug: "addis-teklil",
      deletedAt: null,
    });
    expect((await savePortfolioProjectAction(project())).message).toMatch(
      /already uses this URL slug/
    );

    db.mediaAsset.findMany.mockResolvedValue([]);
    expect((await savePortfolioProjectAction(project())).message).toMatch(
      /deleted from the gallery/
    );
    expect(db.portfolioProject.create).not.toHaveBeenCalled();
  });

  it("frees the slug of a deleted project", async () => {
    db.portfolioProject.findUnique.mockResolvedValueOnce({
      id: "old",
      slug: "addis-teklil",
      deletedAt: new Date(),
    });
    expect((await savePortfolioProjectAction(project())).ok).toBe(true);
    expect(db.portfolioProject.update).toHaveBeenCalledWith({
      where: { id: "old" },
      data: { slug: "addis-teklil-deleted-old" },
    });
  });
});

describe("file permission and list filters", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.mediaAsset.updateMany.mockResolvedValue({ count: 2 });
  });

  it("lets only permitted roles approve files, and logs each file", async () => {
    actor.role = "PORTFOLIO_MANAGER";
    db.adminUser.findUnique.mockResolvedValue(actor);
    const res = await setMediaApprovalAction({
      ids: ["m-1", "m-2"],
      approved: true,
    });
    expect(res.ok).toBe(true);
    expect(db.auditLog.create).toHaveBeenCalledTimes(2);

    db.mediaAsset.updateMany.mockClear();
    db.adminUser.findUnique.mockResolvedValue({
      ...actor,
      role: "INQUIRY_MANAGER",
    });
    await expect(
      setMediaApprovalAction({ ids: ["m-1"], approved: true })
    ).rejects.toThrow();
    expect(db.mediaAsset.updateMany).not.toHaveBeenCalled();
  });

  it("reads category, permission and sort, and ignores unknown values", () => {
    const list = parseProjectListFilters({
      category: "CHURCH_EVENT",
      permission: "pending",
      sort: "category",
    });
    expect(list.where).toEqual({
      category: "CHURCH_EVENT",
      clientPermissionGranted: false,
    });
    expect(list.orderBy[0]).toEqual({ category: "asc" });

    const bad = parseProjectListFilters({
      category: "X",
      permission: "X",
      sort: "constructor",
    });
    expect(bad.where).toEqual({});
    expect(bad.sort).toBe("updated");
  });
});
