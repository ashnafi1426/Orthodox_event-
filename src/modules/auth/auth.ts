import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { AdminRole } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { writeAuditLog } from "./audit";
import { hashPassword, needsPasswordRehash, verifyPassword } from "./password";
import {
  checkRateLimit,
  computeFailureUpdate,
  isAccountLocked,
  resetRateLimit,
} from "./rate-limit";
import { loginSchema } from "./schema";
import { verifyTotpCode } from "./totp";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AdminRole;
      isActive: boolean;
      mustChangePassword: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: AdminRole;
    isActive: boolean;
    mustChangePassword: boolean;
  }
}

const SESSION_MAX_AGE_SECONDS = Number(
  process.env.ADMIN_SESSION_MAX_AGE_SECONDS || 8 * 60 * 60
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/admin/login",
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-authjs.session-token"
          : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        totpCode: { label: "2FA Code", type: "text" },
      },
      async authorize(rawCredentials, request) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase();
        const ip =
          request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          "unknown";

        if (process.env.NODE_ENV === "production") {
          const ipLimit = checkRateLimit(`login:ip:${ip}`);
          const emailLimit = checkRateLimit(`login:email:${email}`);
          if (!ipLimit.allowed || !emailLimit.allowed) {
            return null;
          }
        }

        const user = await db.adminUser.findUnique({
          where: { email },
        });

        if (!user || !user.isActive) {
          return null;
        }

        if (isAccountLocked(user.lockedUntil)) {
          await writeAuditLog({
            actorId: user.id,
            action: "LOGIN_LOCKED",
            entity: "AdminUser",
            entityId: user.id,
            ip,
          });
          return null;
        }

        const passwordOk = await verifyPassword(
          parsed.data.password,
          user.passwordHash
        );

        if (!passwordOk) {
          const failure = computeFailureUpdate(user.failedLoginCount);
          await db.adminUser.update({
            where: { id: user.id },
            data: {
              failedLoginCount: failure.failedLoginCount,
              lockedUntil: failure.lockedUntil,
            },
          });

          await writeAuditLog({
            actorId: user.id,
            action: failure.lockedNow ? "LOGIN_LOCKED" : "LOGIN_FAILED",
            entity: "AdminUser",
            entityId: user.id,
            ip,
          });
          return null;
        }

        if (
          user.role === "SUPER_ADMIN" &&
          user.totpEnabled &&
          user.totpSecret
        ) {
          const totpValid = verifyTotpCode(
            user.totpSecret,
            parsed.data.totpCode ?? ""
          );
          if (!totpValid) {
            await writeAuditLog({
              actorId: user.id,
              action: "LOGIN_FAILED",
              entity: "AdminUser",
              entityId: user.id,
              after: { reason: "invalid_totp" },
              ip,
            });
            return null;
          }
        }

        resetRateLimit(`login:ip:${ip}`);
        resetRateLimit(`login:email:${email}`);

        const rehashedPassword = needsPasswordRehash(user.passwordHash)
          ? await hashPassword(parsed.data.password)
          : undefined;

        await db.adminUser.update({
          where: { id: user.id },
          data: {
            failedLoginCount: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
            ...(rehashedPassword ? { passwordHash: rehashedPassword } : {}),
          },
        });

        await writeAuditLog({
          actorId: user.id,
          action: "LOGIN_SUCCESS",
          entity: "AdminUser",
          entityId: user.id,
          ip,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          isActive: user.isActive,
          mustChangePassword: user.mustChangePassword,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.isActive = user.isActive;
        token.mustChangePassword = user.mustChangePassword;
      }
      if (
        trigger === "update" &&
        session &&
        typeof session === "object" &&
        "mustChangePassword" in session
      ) {
        token.mustChangePassword = Boolean(session.mustChangePassword);
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = token.role as AdminRole;
        session.user.isActive = Boolean(token.isActive);
        session.user.mustChangePassword = Boolean(token.mustChangePassword);
      }
      return session;
    },
  },
});
