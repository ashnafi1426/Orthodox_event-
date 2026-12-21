# Digital Invitations Architecture — SEPHÉLIA Orthodox Events

## 1. Overview & Design Goals

The SEPHÉLIA Digital Invitations platform is built as a **schema-versioned, data-driven rendering engine** backed by PostgreSQL/Prisma. Templates are not hardcoded React pages; instead, each `InvitationTemplate` stores a typed `layoutConfig` JSON document, and each `Invitation` (or template preview) provides structured `data` JSON that the shared `InvitationRenderer` renders consistently across English (`en`), Amharic (`am`), and Afaan Oromo (`om`).

## 2. Schema-Versioned `layoutConfig` (v1)

Every `InvitationTemplate.layoutConfig` validates against `invitationLayoutConfigSchema` (`src/modules/invitations/layout.ts`) and carries a `version: 1` discriminator so future schema versions (v2, v3) can be migrated or rendered alongside v1 without breaking existing templates or published invitations.

### Brand-Token-Only Theme (`theme`)

Templates are strictly constrained to SEPHÉLIA brand tokens (no arbitrary hex colors, neon, or competing palettes):

- `ivory-wine`: Warm Ivory (`#F6EFE3`) canvas, Dark Espresso (`#33221F`) text, Royal Wine (`#A52E3B`) primary accents, Antique Gold (`#C6A15B`) fine dividers.
- `espresso-gold`: Dark Espresso (`#33221F`) canvas, Warm Ivory (`#F6EFE3`) text, Antique Gold (`#C6A15B`) borders/highlights, Royal Wine (`#A52E3B`) CTA accent.
- `wine-ivory`: Royal Wine (`#A52E3B`) header band with Warm Ivory (`#F6EFE3`) card body and Dark Espresso (`#33221F`) typography.

### Layout Variants & Slots

- `layoutVariant`: `"editorial-framed" | "split-portrait" | "ceremonial-arch"`
- `slots`:
  - `showNames`: boolean (couples / honoree names)
  - `showDateTime`: boolean (Gregorian date + optional Ethiopian calendar note + ceremony time)
  - `showChurch`: boolean (Orthodox church / parish name)
  - `showVenue`: boolean (reception / gathering venue)
  - `showMapLink`: boolean (external map URL button)
  - `showPhotos`: boolean + `maxPhotos` (0–3 photos)
  - `showMessage`: boolean (blessing / welcome message)
  - `showRsvpSection`: boolean (for live invitation pages)

### Multilingual & Ge'ez Rendering

- `InvitationRenderer` sets `lang={locale}` on the invitation root and uses the locale-aware font variables (`Cormorant Garamond` + `Inter` for `en`/`om`, `Noto Serif Ethiopic` + `Noto Sans Ethiopic` for `am` with increased line-height).
- Mixed-language content (e.g., Amharic names inside English/Afaan Oromo text) renders cleanly via UTF-8 and fallback Ethiopic font stacks.

## 3. Future-Proofing (Zero-Pain Extensions)

The current Prisma models (`InvitationCategory`, `InvitationTemplate`, `InvitationOrder`, `Invitation`, `RsvpResponse`) include forward-compatible extension points so upcoming phases require only additive migrations:

| Future Feature            | Current Extension Points                                                                                                               | Planned Additive Evolution                                                                                                             |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Self-Service Builder**  | `InvitationTemplate.layoutConfig` (versioned JSON), `Invitation.data` (typed slots), `InvitationTemplate.supportedLocales`             | Add `layoutConfig` v2 options (`customSections[]`) and expose a client-facing slot editor reusing `InvitationRenderer` live preview.   |
| **Client Accounts**       | `InvitationOrder.clientAccountId`, `Invitation.ownerClientId` (nullable string IDs)                                                    | Add `ClientUser` model and foreign-key constraints from `clientAccountId` / `ownerClientId` without altering existing rows.            |
| **Payments & Invoicing**  | `InvitationOrder.metadata` JSON, `InvitationOrderStatus` (`NEW` → `IN_DESIGN` → `PROOF_SENT` → `APPROVED` → `DELIVERED` / `CANCELLED`) | Add `PaymentTransaction` linked to `InvitationOrder.id`; store provider references in `metadata` or dedicated columns.                 |
| **Guest Lists & Seating** | `Invitation.guestListConfig` JSON, `RsvpResponse` linked via `invitationId`                                                            | Add `GuestListEntry` table (`invitationId`, `groupName`, `inviteCode`, `tableNumber`) and link `RsvpResponse.guestEntryId`.            |
| **Engagement Analytics**  | `Invitation.analyticsSummary` JSON (`views`, `rsvpRate`, `shares`)                                                                     | Add `InvitationAnalyticsEvent` append-only log (`invitationId`, `eventType`, `locale`, `createdAt`) rolled up into `analyticsSummary`. |
