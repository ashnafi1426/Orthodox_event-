import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { submitRsvpAction } from "@/modules/invitations/rsvp-actions";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const { slug } = await context.params;
  const invitation = await db.invitation.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    select: { id: true },
  });
  if (!invitation) {
    return NextResponse.json(
      { error: "Published invitation not found" },
      { status: 404 }
    );
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = await submitRsvpAction({
    ...body,
    invitationId: invitation.id,
  });

  if (!result.ok) {
    const status = result.messageKey === "rateLimited" ? 429 : 400;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 201 });
}
