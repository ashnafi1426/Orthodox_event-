import { NextResponse, type NextRequest } from "next/server";
import type { AdminRole } from "@/generated/prisma/client";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";
import { updateRolePermissionsAction } from "@/modules/auth/permissions-actions";

export async function GET() {
  const perm = await requireApiPermission("roles", "READ");
  if (!perm.ok) return perm.response;

  const [roles, permissions] = await Promise.all([
    db.roleDefinition.findMany({
      orderBy: { key: "asc" },
      include: { permissions: { select: { permissionId: true } } },
    }),
    db.permission.findMany({
      orderBy: [{ module: "asc" }, { action: "asc" }],
    }),
  ]);

  return NextResponse.json({ roles, permissions });
}

export async function PATCH(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    roleKey?: AdminRole;
    permissionIds?: string[];
  } | null;

  if (!body?.roleKey || !Array.isArray(body.permissionIds)) {
    return NextResponse.json(
      { error: "roleKey and permissionIds[] are required" },
      { status: 400 }
    );
  }

  const result = await updateRolePermissionsAction({
    roleKey: body.roleKey,
    permissionIds: body.permissionIds,
  });
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
