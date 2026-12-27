// @vitest-environment node
import fs from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import { seedDatabase } from "../../prisma/seed";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const connectionString = process.env.DATABASE_URL;
let pool: Pool | null = null;
let prisma: PrismaClient | null = null;
let dbAvailable = false;

beforeAll(async () => {
  if (!connectionString || connectionString.includes("sephelia_ci")) {
    return;
  }
  try {
    pool = new Pool({ connectionString, connectionTimeoutMillis: 2000 });
    await pool.query("SELECT 1");
    const adapter = new PrismaPg(pool);
    prisma = new PrismaClient({ adapter });
    dbAvailable = true;
  } catch {
    dbAvailable = false;
  }
});

afterAll(async () => {
  await prisma?.$disconnect();
  await pool?.end();
});

describe("Database seed and constraints", () => {
  it("runs seed idempotently with expected counts", async () => {
    if (!dbAvailable || !prisma) return;

    await seedDatabase(prisma);
    await seedDatabase(prisma);

    const [adminCount, serviceCatCount, inviteCatCount, settingCount] =
      await Promise.all([
        prisma.adminUser.count({ where: { role: "SUPER_ADMIN" } }),
        prisma.serviceCategory.count({ where: { deletedAt: null } }),
        prisma.invitationCategory.count(),
        prisma.siteSetting.count(),
      ]);

    expect(adminCount).toBeGreaterThanOrEqual(1);
    expect(serviceCatCount).toBeGreaterThanOrEqual(5);
    expect(inviteCatCount).toBeGreaterThanOrEqual(12);
    expect(settingCount).toBeGreaterThanOrEqual(4);
  }, 60_000);

  it("enforces unique slug constraints", async () => {
    if (!dbAvailable || !prisma) return;

    const testSlug = `test-unique-slug-${Date.now()}`;
    await prisma.portfolioProject.create({
      data: {
        slug: testSlug,
        category: "ORTHODOX_WEDDING",
        status: "DRAFT",
        clientPermissionGranted: false,
      },
    });

    try {
      await expect(
        prisma.portfolioProject.create({
          data: {
            slug: testSlug,
            category: "ORTHODOX_WEDDING",
            status: "DRAFT",
            clientPermissionGranted: false,
          },
        })
      ).rejects.toThrow();
    } finally {
      await prisma.portfolioProject.delete({ where: { slug: testSlug } });
    }
  });

  it("forbids publishing PortfolioProject without clientPermissionGranted", async () => {
    if (!dbAvailable || !prisma) return;

    const testSlug = `test-perm-check-${Date.now()}`;
    await expect(
      prisma.portfolioProject.create({
        data: {
          slug: testSlug,
          category: "ORTHODOX_WEDDING",
          status: "PUBLISHED",
          clientPermissionGranted: false,
        },
      })
    ).rejects.toThrow();
  });
});
