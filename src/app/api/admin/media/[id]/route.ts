import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import {
  deleteMediaAssetAction,
  setMediaApprovalAction,
  updateMediaMetadataAction,
} from "@/modules/media/actions";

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

  if (body.action === "approve") {
    const result = await setMediaApprovalAction({
      ids: [id],
      approved: Boolean(body.approved),
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  const result = await updateMediaMetadataAction({
    ...(body as Parameters<typeof updateMediaMetadataAction>[0]),
    id,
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
  const result = await deleteMediaAssetAction(id);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
