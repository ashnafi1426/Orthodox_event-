import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";

export async function GET() {
  const perm = await requireApiPermission("portfolio", "READ");
  if (!perm.ok) return perm.response;

  const [
    publishedProjects,
    draftProjects,
    projectsAwaitingPermission,
    mediaAwaitingApproval,
  ] = await Promise.all([
    db.portfolioProject.count({
      where: { status: "PUBLISHED", deletedAt: null },
    }),
    db.portfolioProject.count({
      where: { status: "DRAFT", deletedAt: null },
    }),
    db.portfolioProject.count({
      where: { clientPermissionGranted: false, deletedAt: null },
    }),
    db.mediaAsset.count({
      where: { clientApproved: false, deletedAt: null },
    }),
  ]);

  return NextResponse.json({
    role: "PORTFOLIO_MANAGER",
    publishedProjects,
    draftProjects,
    projectsAwaitingPermission,
    mediaAwaitingApproval,
  });
}
