import { NextResponse, type NextRequest } from "next/server";
import type { AdminRole } from "@/generated/prisma/client";
import { verifySameOrigin } from "@/lib/csrf";
import {
  deleteAdminUserAction,
  sendUserPasswordResetAction,
  toggleAdminUserStatusAction,
  updateAdminUserAction,
  updateAdminUserRoleAction,
} from "@/modules/auth/users-actions";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const action = body.action as string | undefined;

  if (action === "role") {
    const result = await updateAdminUserRoleAction(
      id,
      String(body.role ?? "") as AdminRole
    );
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (action === "status") {
    const result = await toggleAdminUserStatusAction(
      id,
      Boolean(body.isActive)
    );
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (action === "passwordReset") {
    const result = await sendUserPasswordResetAction(id);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  const result = await updateAdminUserAction({
    userId: id,
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    role: typeof body.role === "string" ? body.role : undefined,
    isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
    mustChangePassword:
      typeof body.mustChangePassword === "boolean"
        ? body.mustChangePassword
        : undefined,
    regeneratePassword: Boolean(body.regeneratePassword),
  });
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { id } = await context.params;
  const result = await deleteAdminUserAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
