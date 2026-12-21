import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import createMiddleware from "next-intl/middleware";
import { db } from "./lib/db";
import { applySecurityHeaders } from "./lib/security-headers";
import { routing } from "./modules/i18n/routing";
import { can, resourceForAdminPath } from "./modules/auth/permissions";

const intlMiddleware = createMiddleware(routing);

let redirectCache: {
  items: Array<{ from: string; to: string }>;
  expiresAt: number;
} = {
  items: [],
  expiresAt: 0,
};

async function getCachedRedirects() {
  const now = Date.now();
  if (now < redirectCache.expiresAt) return redirectCache.items;
  try {
    const setting = await db.siteSetting.findUnique({
      where: { key: "redirects" },
    });
    const items =
      (setting?.value as { items?: Array<{ from: string; to: string }> } | null)
        ?.items ?? [];
    redirectCache = { items, expiresAt: now + 30_000 };
    return items;
  } catch {
    return redirectCache.items;
  }
}

const PUBLIC_ADMIN_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV !== "production";
  request.headers.set("x-nonce", nonce);

  if (pathname.startsWith("/admin")) {
    const isPublicAdmin = PUBLIC_ADMIN_PATHS.has(pathname);
    const secret = process.env.AUTH_SECRET;
    const token = secret
      ? await getToken({
          req: request,
          secret,
          secureCookie: process.env.NODE_ENV === "production",
        })
      : null;

    if (!isPublicAdmin) {
      if (!token || token.isActive === false) {
        const loginUrl = new URL("/admin/login", request.url);
        const res = NextResponse.redirect(loginUrl);
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
        return res;
      }

      if (
        token.mustChangePassword === true &&
        pathname !== "/admin/change-password"
      ) {
        const changeUrl = new URL("/admin/change-password", request.url);
        const res = NextResponse.redirect(changeUrl);
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
        return res;
      }

      if (
        pathname !== "/admin/change-password" &&
        pathname !== "/admin/forbidden"
      ) {
        const resource = resourceForAdminPath(pathname);
        if (
          !can(
            {
              id: String(token.id ?? ""),
              role: String(token.role ?? ""),
              isActive: Boolean(token.isActive),
            },
            "read",
            resource
          )
        ) {
          const forbiddenUrl = new URL("/admin/forbidden", request.url);
          const res = NextResponse.rewrite(forbiddenUrl, { status: 403 });
          res.headers.set("X-Robots-Tag", "noindex, nofollow");
          applySecurityHeaders(res.headers, { nonce, isDev });
          return res;
        }
      }
    }

    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    applySecurityHeaders(res.headers, { nonce, isDev });
    return res;
  }

  const redirects = await getCachedRedirects();
  const matched = redirects.find((r) => r.from === pathname);
  if (matched) {
    const targetUrl = matched.to.startsWith("http")
      ? matched.to
      : new URL(matched.to, request.url).toString();
    const res = NextResponse.redirect(targetUrl, 301);
    applySecurityHeaders(res.headers, { nonce, isDev });
    return res;
  }

  if (pathname.startsWith("/i/")) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    applySecurityHeaders(res.headers, { nonce, isDev });
    return res;
  }

  const res = intlMiddleware(request);
  applySecurityHeaders(res.headers, { nonce, isDev });
  return res;
}

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|.*\\..*).*)"],
};
