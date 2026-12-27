# Architecture Decision Records (ADR) — SEPHÉLIA Orthodox Events

This log records key architectural and engineering decisions for the project.

---

## Template

```markdown
## ADR-NNN: Title

- **Date**: YYYY-MM-DD
- **Status**: Proposed | Accepted | Superseded
- **Context**: Why this decision is needed.
- **Decision**: What was decided.
- **Consequences**: Trade-offs, constraints, and follow-up actions.
```

---

## ADR-001: Core Technology Stack and Package Manager

- **Date**: 2026-12-18
- **Status**: Accepted
- **Context**: Establish a cohesive, type-safe, production-ready stack for a multilingual, photography-driven event planning platform with admin workflows, digital invitations, and RSVP handling.
- **Decision**: Use Next.js (latest stable, App Router), React, TypeScript (`strict`), Tailwind CSS, PostgreSQL 16, Prisma, Auth.js, `next-intl`, Zod, React Hook Form, Resend, Cloudflare Turnstile, Vitest, Playwright, ESLint, Prettier, and `pnpm` as the package manager.
- **Consequences**: Unified TypeScript toolchain across server/client, strict schema validation at boundaries, and automated unit + E2E verification.

## ADR-002: Multilingual Routing and Content Fallback (`en`, `am`, `om`)

- **Date**: 2026-12-18
- **Status**: Accepted
- **Context**: SEPHÉLIA serves the Ethiopian market and international diaspora in English (`en`), Amharic (`am`), and Afaan Oromo (`om`).
- **Decision**: Use `next-intl` with locale-prefixed routes (`/en`, `/am`, `/om`), UTF-8 encoding throughout, and per-locale database fields for dynamic content. Missing translations fall back to English (`en`) and are flagged in the admin interface.
- **Consequences**: All UI strings must go through i18n message catalogs (zero hardcoded copy), and DB schemas must model per-locale content cleanly.

## ADR-003: Design Tokens and Self-Hosted Typography

- **Date**: 2026-12-18
- **Status**: Accepted
- **Context**: Brand identity requires exact color fidelity, editorial typography across Latin and Ethiopic scripts, and strong Core Web Vitals.
- **Decision**: Define brand colors (`#A52E3B`, `#D66A27`, `#C6A15B`, `#F6EFE3`, `#33221F`) strictly as design tokens (never hardcoded elsewhere) and self-host `Cormorant Garamond`, `Inter`, `Noto Serif Ethiopic`, and `Noto Sans Ethiopic` via `next/font`.
- **Consequences**: Consistent theming, zero external font-CDN layout shift or privacy leakage, and strict adherence to brand rules.

## ADR-004: Media Storage Behind a Storage Adapter

- **Date**: 2026-12-18
- **Status**: Accepted
- **Context**: Photography and media assets are central to the site and will be hosted on Cloudinary, while keeping the application decoupled from vendor lock-in.
- **Decision**: Wrap Cloudinary behind a storage adapter interface so upload, delivery, and transformation logic is isolated from domain/UI code.
- **Consequences**: Media provider can be swapped or mocked in tests without touching feature code.

## ADR-005: Database Content Translation Pattern and Completeness Tracking

- **Date**: 2026-12-18
- **Status**: Accepted
- **Context**: Database-backed content (services, portfolio items, resources, invitations) must support `en`, `am`, and `om`, fall back to `en` when a translation is missing, and surface missing translations in the admin.
- **Decision**: Store per-locale fields keyed by `en`, `am`, `om` (via `Translation` tables or JSON locale maps) and resolve them through `getLocalized(entity, locale)` and `getTranslationCompleteness(translations, requiredFields)` in `src/modules/i18n/localized.ts`.
- **Consequences**: Uniform fallback behavior across all public routes and automated admin completeness reporting.

## ADR-006: Database Overrides for UI Translation Strings (`messages/*.json`)

- **Date**: 2026-12-18
- **Status**: Accepted
- **Context**: Non-technical staff need to adjust UI copy across `en`, `am`, and `om` from the Admin Languages module without editing repository JSON files or redeploying.
- **Decision**: Keep `messages/{en,am,om}.json` as the version-controlled baseline and store optional runtime overrides in `SiteSetting` under key `i18n_overrides`, editable via `/admin/languages`.
- **Consequences**: Safe baseline fallback is always guaranteed in git while allowing staff-managed copy refinements in production.

## ADR-007: Public Pages Are Rendered per Request

- **Date**: 2026-12-25
- **Status**: Accepted
- **Context**: The Content Security Policy uses a new nonce for every request. Statically generated pages contain no valid nonce, so browsers blocked all scripts on them in production.
- **Decision**: `src/app/[locale]/layout.tsx` and `src/app/admin/layout.tsx` use `dynamic = "force-dynamic"`.
- **Consequences**: Menus, forms and language switching work on every page and staff changes are visible at once. Each visit needs database queries.

## ADR-008: Website Content Lives in `prisma/content` and Is Added with `db:content`

- **Date**: 2026-12-25
- **Status**: Accepted
- **Context**: The guidelines ask for five service categories with separate detail pages, privacy and terms texts and planning resources. Staff edit these in the CMS.
- **Decision**: Starting content is typed data in `prisma/content/*`. `syncWebsiteContent` creates missing rows and replaces only untouched first-version text. Text with `[PLACEHOLDER` is never shown to visitors.
- **Consequences**: `npm run db:content` can be run again safely; staff edits are never overwritten.

## ADR-009: Public Website Layout Restyle

- **Date**: 2026-12-26
- **Status**: Accepted
- **Context**: The owner asked for the layout style of a reference website, but not its contents.
- **Decision**: Take over the layout ideas (translucent header, photo banners with a curved edge, centred section headings, floating cards, coloured bands, FAQ on the homepage, light footer) through shared components. Keep the brand colours, fonts, logo, photos and texts.
- **Consequences**: New pages should start with `PageHero` and use `Section`. See "Page Layout Style" in `docs/design-system.md`.
