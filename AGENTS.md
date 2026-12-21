# AGENTS.md — SEPHÉLIA Orthodox Events

You are the lead engineer for the official website of **SEPHÉLIA Orthodox Events**, a premium Ethiopian Orthodox event planning brand (Ethiopia market, international reach).

---

## Stack

- **Framework**: Next.js (latest stable, App Router), React
- **Language**: TypeScript (`strict: true`)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL 16 + Prisma
- **Authentication**: Auth.js
- **Internationalization**: `next-intl`
- **Validation & Forms**: Zod, React Hook Form
- **Media Storage**: Cloudinary (behind a storage adapter)
- **Email**: Resend
- **Bot Protection**: Cloudflare Turnstile
- **Testing**: Vitest (unit/logic), Playwright (E2E/key flows)
- **Code Quality**: ESLint + Prettier
- **Package Manager**: `pnpm`

---

## Brand Rules (Non-Negotiable)

1. **Colors** (exact HEX — define as design tokens, never hardcode elsewhere):
   - Primary — Royal Wine: `#A52E3B`
   - Secondary (sparingly) — Burnt Orange: `#D66A27`
   - Premium highlights (selectively) — Antique Gold: `#C6A15B`
   - Main background — Warm Ivory: `#F6EFE3`
   - Text & dark sections — Dark Espresso: `#33221F`
   - No neon colors, no competing palettes, no unnecessary gradients, no excess gold.

2. **Fonts** (self-host via `next/font`):
   - English headings: `Cormorant Garamond`
   - English body: `Inter`
   - Amharic headings: `Noto Serif Ethiopic`
   - Amharic body: `Noto Sans Ethiopic`
   - Afaan Oromo: `Inter`

3. **Logo**:
   - Use ONLY the official files provided in `/public/brand`.
   - Never redraw, recolor, distort, or invent variants.
   - Logo is tagline-free.
   - English wordmark with the Amharic name beneath where appropriate.

4. **Visual Direction & Cultural Respect**:
   - No generic corporate-event look.
   - No decorative religious symbols or crosses used as ornaments; no inappropriate religious imagery.
   - Photography-driven, editorial, generous spacing, premium, and minimal.

5. **Factual Integrity & Placeholders**:
   - Never invent content that claims facts: no fake testimonials, clients, awards, addresses, phone numbers, or prices.
   - Use clearly marked placeholders (e.g. `"[PLACEHOLDER – replace]"`) and list every placeholder in `docs/placeholders.md`.

---

## Engineering Rules

6. **Internationalization (`en`, `am`, `om`)**:
   - Support English (`en`), Amharic (`am`), and Afaan Oromo (`om`) from day one with routes `/en`, `/am`, `/om`.
   - UTF-8 everywhere.
   - Every user-facing string goes through i18n; never hardcode text.
   - Content stored in the database has per-locale fields.
   - Missing translations fall back to English and are flagged in the admin.

7. **Responsive & Accessibility**:
   - Mobile-first design with minimum supported viewport `360px`.
   - Touch targets `>= 44px`.
   - WCAG 2.2 AA compliance where practical, proper heading hierarchy, and visible focus states.

8. **Validation & Authorization**:
   - Server-side validation (Zod) on every mutation.
   - Authorization checks on every admin route and server action; never rely on hidden UI.

9. **Performance**:
   - Use `next/image`, AVIF/WebP formats, and lazy loading.
   - Minimize client JS (prefer React Server Components).
   - Optimize for strong Core Web Vitals.

10. **Privacy & Consent**:
    - Client data (phones, emails, RSVP data) is sensitive.
    - Never log PII.
    - Respect client permission flags before publishing any photo or video.

11. **Testing**:
    - Every feature ships with tests: Vitest for business logic and Playwright for key user flows.

12. **Post-Task Verification & Reporting**:
    - After each task, run lint, typecheck, tests, and build.
    - Never leave failing checks.
    - Summarize files changed and any manual steps the user must perform.

---

## Project Documentation

- `docs/progress.md` — Checklist of prompts 1–20.
- `docs/decisions.md` — Architecture Decision Record (ADR) log.
- `docs/placeholders.md` — Registry of all `[PLACEHOLDER – replace]` items.
- `docs/sitemap.md` — Page tree and localized route structure.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
