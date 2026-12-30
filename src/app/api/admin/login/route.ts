import { NextResponse, type NextRequest } from "next/server";
import { AuthError } from "next-auth";
import { verifySameOrigin } from "@/lib/csrf";
import { signIn } from "@/modules/auth/auth";
import { db } from "@/lib/db";
import { loginSchema } from "@/modules/auth/schema";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Valid email and password are required." },
      { status: 400 }
    );
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      totpCode: parsed.data.totpCode ?? "",
      redirect: false,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { ok: false, error: "Invalid email, password, or 2FA code." },
        { status: 401 }
      );
    }
    throw err;
  }

  const user = await db.adminUser.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
    },
  });

  return NextResponse.json({ ok: true, user }, { status: 200 });
}
