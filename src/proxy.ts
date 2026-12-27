import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import createMiddleware from "next-intl/middleware";
import { db } from "./lib/db";
import { applySecurityHeaders } from "./lib/security-headers";
import { routing, type AppLocale } from "./modules/i18n/routing";
import { hasDbPermission } from "./modules/auth/guard";
import { resourceForAdminPath } from "./modules/auth/permissions";

/** One language router per default language chosen in Admin → Settings. */
const intlMiddlewares = Object.fromEntries(
  routing.locales.map((defaultLocale) => [
    defaultLocale,
    createMiddleware({ ...routing, defaultLocale }),
  ])
) as Record<AppLocale, ReturnType<typeof createMiddleware>>;

interface RoutingSettings {
  redirects: Array<{ from: string; to: string }>;
  defaultLocale: AppLocale;
}

let settingsCache: RoutingSettings & { expiresAt: number } = {
  redirects: [],
  defaultLocale: routing.defaultLocale,
  expiresAt: 0,
};

async function getRoutingSettings(): Promise<RoutingSettings> {
  const now = Date.now();
  if (now < settingsCache.expiresAt) return settingsCache;
  try {
    const rows = await db.siteSetting.findMany({
      where: { key: { in: ["redirects", "language_settings"] } },
    });
    const value = (key: string) => rows.find((r) => r.key === key)?.value;
    const stored = (
      value("language_settings") as { defaultLocale?: string } | undefined
    )?.defaultLocale;
    settingsCache = {
      redirects:
        (
          value("redirects") as
            | { items?: RoutingSettings["redirects"] }
            | undefined
        )?.items ?? [],
      defaultLocale:
        routing.locales.find((l) => l === stored) ?? routing.defaultLocale,
      expiresAt: now + 30_000,
    };
  } catch {
    // Keep the last known settings while the database is unavailable.
  }
  return settingsCache;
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
        const allowed = await hasDbPermission(
          {
            id: String(token.id ?? ""),
            role: String(token.role ?? ""),
            isActive: Boolean(token.isActive),
          },
          resource,
          "read"
        );
        if (!allowed) {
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

  const { redirects, defaultLocale } = await getRoutingSettings();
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

  const res = intlMiddlewares[defaultLocale](request);
  applySecurityHeaders(res.headers, { nonce, isDev });
  return res;
}

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|.*\\..*).*)"],
};
