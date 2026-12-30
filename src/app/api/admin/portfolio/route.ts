import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import { savePortfolioProjectAction } from "@/modules/portfolio/actions";

export async function GET() {
  const perm = await requireApiPermission("portfolio", "READ");
  if (!perm.ok) return perm.response;

  const items = await db.portfolioProject.findMany({
    where: { deletedAt: null },
    orderBy: [{ createdAt: "desc" }],
    include: {
      translations: true,
      media: { include: { media: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = await savePortfolioProjectAction(body);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
