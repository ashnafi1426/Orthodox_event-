import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { deleteBlogPostAction } from "@/modules/content/actions";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { id } = await context.params;
  const result = await deleteBlogPostAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 404 });
}
