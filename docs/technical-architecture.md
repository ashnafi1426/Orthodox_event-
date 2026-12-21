# Technical Architecture — SEPHÉLIA Orthodox Events

## 1. Technology Stack

- **Framework:** Next.js 16 (App Router, Server Components & Server Actions), React 19, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 with exact brand CSS variables (`src/app/globals.css`) and self-hosted Google Fonts (`Cormorant Garamond`, `Inter`, `Noto Serif Ethiopic`, `Noto Sans Ethiopic`)
- **Database:** PostgreSQL + Prisma 7 (`prisma/schema.prisma`, `src/generated/prisma`)
- **Auth & RBAC:** Auth.js (`next-auth` v5 Credentials + JWT + optional TOTP 2FA) backed by database `Role`, `Permission`, `RolePermission`, `Session`, `PasswordResetToken`, and `AuditLog` models
- **i18n:** `next-intl` (`en`, `am`, `om` with `localePrefix: "always"`, `hreflang` alternates + `x-default`, `getLocalized()` DB fallback helper)
- **Media & Forms:** `StorageProvider` (`CloudinaryProvider` / `LocalDiskProvider`), `SephImage` (`next/image` + Cloudinary `f_auto,q_auto`), React Hook Form + Zod, Resend, Cloudflare Turnstile
- **Testing:** Vitest + Testing Library (unit/integration) and Playwright + axe-core (E2E & WCAG 2.2 AA)

## 2. Folder Structure

- `src/app/[locale]/(site)/` — Public multilingual routes (`Home`, `About`, `Services`, `Weddings`, `Orthodox Celebrations`, `Portfolio`, `Digital Invitations`, `Resources`, `Contact`, `Privacy`, `Terms`)
- `src/app/[locale]/invite/[slug]/` & `src/app/i/[slug]/` — Private client digital invitations (`noindex`)
- `src/app/admin/` — Role-protected admin console (`noindex`, English UI)
- `src/app/api/admin/` — RBAC-protected admin APIs (`inquiries/export`, `invitations/[id]/qr`, `invitations/[id]/rsvps/export`, `media/sign`, `media/upload`, `widgets/*`)
- `src/modules/` — Domain modules (`auth`, `content`, `services`, `portfolio`, `invitations`, `inquiries`, `media`, `i18n`, `seo`)
- `src/components/` — Reusable UI primitives (`ui/`), layout (`layout/`), public sections (`sections/`), forms (`forms/`), invitations (`invitations/`), and admin UI (`admin/`)

## 3. Authentication & RBAC Architecture

- **Roles:** `SUPER_ADMIN`, `CONTENT_ADMIN`, `PORTFOLIO_MANAGER`, `INQUIRY_MANAGER`.
- **Server Enforcement:** Every admin page calls `requireAdminPage()`, every server action calls `requirePermission()` / `requireAdminAction()`, every admin API route calls `requireApiPermission()`, and `src/proxy.ts` enforces edge/middleware access (`403` rewrite to `/admin/forbidden`).
- **Safety Invariants:** Nobody can change their own role; the last active `SUPER_ADMIN` cannot be demoted, deactivated, or deleted; `SUPER_ADMIN` permissions are locked read-only in `/admin/permissions`; weak password hashes (`bcrypt` cost `< 12`) are automatically rehashed on login.

## 4. Media, Client Approval & Privacy

- Uploads validate MIME magic bytes, extensions (rejecting SVG), and size limits (`10 MB` images / `200 MB` videos), strip EXIF GPS data, and store under randomized filenames.
- `MediaAsset.clientApproved` can only be set by users with `gallery:approve_client` (`PORTFOLIO_MANAGER` and `SUPER_ADMIN`); `CONTENT_ADMIN` can upload and edit metadata without approving.
- Public portfolio queries (`src/modules/portfolio/public-portfolio.ts`, `home-data.ts`, `weddings/page.tsx`) enforce `PortfolioProject.status = PUBLISHED`, `clientPermissionGranted = true`, and `MediaAsset.clientApproved = true` at the data layer.

## 5. Digital Invitations (Stage 1 & Stage 2 Readiness)

- **Stage 1 (Implemented):** Schema-versioned `layoutConfig` (`InvitationRenderer`), 8 seeded categories, catalog & customization order flow (`InvitationOrder`), admin template/category/order management, unguessable `/invite/[slug]` and `/i/[slug]` routes, RSVP (`RsvpResponse`) with deadline & rate limit, WhatsApp share, `.ics` calendar export, and server-side SVG/PNG QR generation.
- **Stage 2 Ready (Schema Reserved):** `InvitationOrder.clientAccountId`, `Invitation.ownerClientId`, `guestListConfig`, and `analyticsSummary` are reserved in `prisma/schema.prisma` (see `docs/invitations-architecture.md`) without premature client-account or payment UI.
