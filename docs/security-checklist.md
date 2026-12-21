# Security Hardening Checklist (Guidelines Section 16)

| Control                                                      | Implementation                                                                                                                                                                                                                               | Verification / Test                                                                                                                      |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Strict Nonce CSP & Security Headers**                   | `src/lib/security-headers.ts`, `src/proxy.ts` (`x-nonce`, HSTS, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options: nosniff`)                                               | `src/modules/security/security.test.ts`                                                                                                  |
| **2. CSRF, Zod, Prisma, Output Encoding & XSS Sanitization** | Next.js Server Actions built-in Origin check; `src/lib/csrf.ts` (`verifySameOrigin`) on API POST routes; Zod schemas in `src/modules/*/schema.ts`; Prisma parameterized queries; `sanitizeRichTextHtml` in `src/modules/content/sanitize.ts` | `src/modules/security/security.test.ts`, `src/modules/content/cms.test.ts`                                                               |
| **3. Rate Limiting & Spam Protection**                       | `src/lib/rate-limiter.ts` (`InMemoryRateLimiter` + `UpstashRedisRateLimiter` interface), `src/modules/auth/rate-limit.ts`, `src/modules/inquiries/spam.ts` (Turnstile + honeypot + min-submit + hashed-IP rate limit)                        | `src/modules/security/security.test.ts`, `src/modules/inquiries/inquiries.test.ts`, `src/modules/invitations/client-invitations.test.ts` |
| **4. Secrets Management & CI Scanning**                      | `src/lib/env.ts` (Zod env validation), `.env.example`, `.github/workflows/ci.yml` (`gitleaks/gitleaks-action@v2` + `pnpm audit --prod --audit-level=high`)                                                                                   | CI workflow `.github/workflows/ci.yml`                                                                                                   |
| **5. Privacy, Consent & DSAR**                               | `/[locale]/privacy`, `/[locale]/terms`, `CookieConsentAndAnalytics.tsx` (GA4 strictly after consent), `docs/data-subject-requests.md`, `hashClientIp`, no PII in logs                                                                        | `e2e/seo-analytics.spec.ts`, `src/modules/seo/seo.test.ts`                                                                               |
| **6. Admin Hardening**                                       | `src/modules/auth/auth.ts` (bcrypt >= 12, session rotation/expiry), `totp.ts` (optional 2FA), `password.ts`, `lockout.test.ts`, `lastLoginAt` on `AdminUser`, immutable `AuditLog`                                                           | `src/modules/auth/lockout.test.ts`, `src/modules/auth/permissions.test.ts`, `src/modules/auth/audit.test.ts`                             |
| **7. Backups & Media Backup**                                | `scripts/backup.sh` (`pg_dump` + gzip + AES-256-CBC), `scripts/restore.sh`                                                                                                                                                                   | Restore test procedure documented below                                                                                                  |

## Database Backup Schedule & Restore Test

### Recommended Host Schedule

- Run `scripts/backup.sh` daily at `02:00 UTC` via host cron or managed scheduler (e.g. GitHub Actions / Render Cron / Railway Cron) and sync `backups/*.sql.gz.enc` to off-site encrypted object storage (S3 / R2).

### Documented Restore Test Procedure

1. Provision a scratch PostgreSQL database (`sephelia_restore_test`).
2. Run:
   ```bash
   DATABASE_URL="postgresql://.../sephelia_restore_test" BACKUP_ENCRYPTION_KEY="..." ./scripts/restore.sh ./backups/sephelia-YYYYMMDDTHHMMSSZ.sql.gz.enc
   ```
3. Verify row counts (`SELECT count(*) FROM "AdminUser";`, `SELECT count(*) FROM "Inquiry";`).
4. Drop the scratch database after verification.

### Media Backup

- **Cloudinary**: Enable Cloudinary Auto-Backup (S3/GCS bucket sync) in the Cloudinary Console so all uploaded `MediaAsset` and `invitation-orders` assets are replicated automatically.
- **Local Development**: Back up `public/uploads/` alongside database snapshots.
