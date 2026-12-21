# Deployment & Operations Guide — SEPHÉLIA Orthodox Events

## 1. Prerequisites

- **Node.js:** `22.x` LTS
- **Package Manager:** `pnpm` (`10.x` via Corepack or standalone binary)
- **Database:** PostgreSQL 16+ (or managed PostgreSQL with SSL)
- **External Services:** Cloudinary (media storage), Resend (transactional email), Cloudflare Turnstile (spam protection), Google Analytics 4 (consent-gated)

## 2. Environment Variables

Copy `.env.example` to `.env.local` (or configure in your hosting provider's secret manager). All required variables are validated at startup via `src/lib/env.ts` (Zod).

- `DATABASE_URL` — PostgreSQL connection string (`postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require` in production)
- `AUTH_SECRET` — Random 32+ byte secret (`openssl rand -base64 32`)
- `NEXT_PUBLIC_SITE_URL` — Canonical HTTPS origin (e.g., `https://sephelia-events.et`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials
- `RESEND_API_KEY`, `CONTACT_EMAIL_TO` — Transactional email configuration
- `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` — Cloudflare Turnstile keys
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — Fallback WhatsApp number (overridable in `/admin/settings`)
- `NEXT_PUBLIC_GA4_ID` — Fallback GA4 Measurement ID (`G-...`, overridable in `/admin/settings`; loaded only after cookie consent)
- `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` — Initial Super Admin seed credentials (`>= 12` chars)

## 3. Database Migration & Idempotent Seed

Never use `prisma migrate reset` on production. Apply additive migrations only:

```bash
pnpm exec prisma migrate deploy
pnpm db:seed
```

`prisma/seed.ts` uses `upsert` across all roles, permissions, categories, starter templates, pages, and default settings so it is safe to run against a populated database.

## 4. Build & Start

```bash
pnpm check   # ESLint, TypeScript typecheck, Vitest unit/integration suite
pnpm build   # Next.js production build
pnpm start   # Start production server on port 3000
```

## 5. HTTPS, Security Headers & Google Search Console

- **HTTPS & HSTS:** Terminate TLS at your reverse proxy / CDN (Vercel, Cloudflare, or Nginx) and enforce HTTPS redirects. `src/lib/security-headers.ts` sets `Strict-Transport-Security`, nonce-based `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Admin & Private Invites:** `/admin/*`, `/invite/*`, and `/i/*` emit `X-Robots-Tag: noindex, nofollow` and are disallowed in `/robots.txt` (`src/app/robots.ts`) and excluded from `/sitemap.xml` (`src/app/sitemap.ts`).
- **Google Search Console:** Set the verification token in `/admin/seo` (stored in `SiteSetting`) or verify via DNS TXT record, then submit `https://<domain>/sitemap.xml`.
- **GA4:** Configure `G-...` in `/admin/settings`. The script is gated behind explicit user cookie consent (`CookieConsentAndAnalytics.tsx`).

## 6. Database Backups & Restore

- **Backup:** Run `scripts/backup.sh` via cron (e.g., daily at `02:00 UTC`). It produces a timestamped, compressed `pg_dump` archive (and supports GPG encryption when `BACKUP_GPG_RECIPIENT` is set).
- **Restore:** Run `scripts/restore.sh <backup-file>` against a target database and verify row counts with `pnpm exec prisma migrate status`.
- **Media Backup:** Enable Cloudinary auto-backup or periodic bucket replication for uploaded assets.
