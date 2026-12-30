import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import { createAdminUserAction } from "@/modules/auth/users-actions";

export async function GET() {
  const perm = await requireApiPermission("users", "READ");
  if (!perm.ok) return perm.response;

  const items = await db.adminUser.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      totpEnabled: true,
      mustChangePassword: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const fd = new FormData();
  fd.set("name", String(body.name ?? ""));
  fd.set("email", String(body.email ?? ""));
  fd.set("role", String(body.role ?? ""));
  if (typeof body.temporaryPassword === "string") {
    fd.set("temporaryPassword", body.temporaryPassword);
  }

  const result = await createAdminUserAction(null, fd);
  return NextResponse.json(result, { status: result.ok ? 201 : 400 });
}
