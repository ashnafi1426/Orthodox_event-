import { NextResponse } from "next/server";
import { getAdminUser } from "@/modules/auth/guard";
import { getEffectivePermissions } from "@/modules/auth/authorization";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const permissions = await getEffectivePermissions(user);

  return NextResponse.json(
    {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
      role: user.role,
      permissions,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
