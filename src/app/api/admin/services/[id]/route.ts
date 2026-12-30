import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { deleteServiceAction } from "@/modules/services/actions";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { id } = await context.params;
  const result = await deleteServiceAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 404 });
}
