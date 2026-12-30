import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import {
  submitGeneralInquiryAction,
  submitWeddingInquiryAction,
} from "@/modules/inquiries/actions";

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

  const isWedding = body.type === "WEDDING";
  const result = isWedding
    ? await submitWeddingInquiryAction(
        body as Parameters<typeof submitWeddingInquiryAction>[0]
      )
    : await submitGeneralInquiryAction(
        body as Parameters<typeof submitGeneralInquiryAction>[0]
      );

  if (!result.ok) {
    const status = result.errorCode === "rateLimited" ? 429 : 400;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 201 });
}
