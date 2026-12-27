# SEPHÉLIA Design System

Design tokens, typography, spacing, motion, and accessibility rules for **SEPHÉLIA Orthodox Events**.

---

## 1. Color Tokens

### Brand Palette (Exact HEX)

| Token         | CSS Variable            | HEX       | Role                                                      |
| ------------- | ----------------------- | --------- | --------------------------------------------------------- |
| Royal Wine    | `--color-royal-wine`    | `#A52E3B` | Primary brand color, primary CTAs, active states          |
| Burnt Orange  | `--color-burnt-orange`  | `#D66A27` | Secondary accent (used sparingly)                         |
| Antique Gold  | `--color-antique-gold`  | `#C6A15B` | Premium highlights (used selectively)                     |
| Warm Ivory    | `--color-warm-ivory`    | `#F6EFE3` | Main page background and light text on dark/wine surfaces |
| Dark Espresso | `--color-dark-espresso` | `#33221F` | Primary body/heading text and dark editorial sections     |

### Derived Tints & Shades (Hover, Borders, Disabled Only)

Derived tokens are strictly limited to interactive states, subtle surfaces, borders, and muted text:

| Token               | CSS Variable                  | HEX       | Usage                                         |
| ------------------- | ----------------------------- | --------- | --------------------------------------------- |
| Royal Wine Hover    | `--color-royal-wine-hover`    | `#8C2531` | Primary button hover                          |
| Royal Wine Active   | `--color-royal-wine-active`   | `#751E28` | Primary button active/pressed                 |
| Royal Wine Tint     | `--color-royal-wine-tint`     | `#F3E2E2` | Subtle badge/active nav background            |
| Burnt Orange Hover  | `--color-burnt-orange-hover`  | `#BA591D` | Secondary accent hover                        |
| Antique Gold Hover  | `--color-antique-gold-hover`  | `#B08C48` | Gold-accent button hover                      |
| Antique Gold Tint   | `--color-antique-gold-tint`   | `#F5EEDC` | Subtle highlight surface                      |
| Warm Ivory Soft     | `--color-warm-ivory-soft`     | `#FAF6EF` | Elevated card/modal surface                   |
| Warm Ivory Muted    | `--color-warm-ivory-muted`    | `#EAE0CF` | Disabled surfaces, skeletons, subtle dividers |
| Warm Ivory Border   | `--color-warm-ivory-border`   | `#D8CCB8` | Input and card borders                        |
| Dark Espresso Muted | `--color-dark-espresso-muted` | `#5E4B47` | Secondary captions, hints, muted labels       |
| Dark Espresso Hover | `--color-dark-espresso-hover` | `#241715` | Dark surface hover                            |

---

## 2. WCAG 2.2 AA Contrast Verification

Minimum thresholds: **4.5:1** for normal text, **3.0:1** for large text (`>= 24px` or `>= 18.67px` bold) and UI components.

| Foreground                      | Background                   | Ratio       | WCAG AA Result                       | Usage Rule                                                                                            |
| ------------------------------- | ---------------------------- | ----------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Dark Espresso (`#33221F`)       | Warm Ivory (`#F6EFE3`)       | **13.23:1** | Pass (AAA)                           | Default body & heading text                                                                           |
| Dark Espresso Muted (`#5E4B47`) | Warm Ivory (`#F6EFE3`)       | **7.14:1**  | Pass (AAA)                           | Secondary text, hints, captions                                                                       |
| Dark Espresso (`#33221F`)       | Warm Ivory Soft (`#FAF6EF`)  | **14.03:1** | Pass (AAA)                           | Card & modal text                                                                                     |
| Dark Espresso (`#33221F`)       | Warm Ivory Muted (`#EAE0CF`) | **11.56:1** | Pass (AAA)                           | Badges & muted chips                                                                                  |
| Royal Wine (`#A52E3B`)          | Warm Ivory (`#F6EFE3`)       | **6.02:1**  | Pass (AA)                            | Links, eyebrows, outline button text                                                                  |
| Royal Wine Hover (`#8C2531`)    | Warm Ivory (`#F6EFE3`)       | **7.58:1**  | Pass (AAA)                           | Hover links & outline buttons                                                                         |
| Warm Ivory (`#F6EFE3`)          | Royal Wine (`#A52E3B`)       | **6.02:1**  | Pass (AA)                            | Primary button text                                                                                   |
| Warm Ivory (`#F6EFE3`)          | Royal Wine Hover (`#8C2531`) | **7.58:1**  | Pass (AAA)                           | Primary button hover text                                                                             |
| Warm Ivory (`#F6EFE3`)          | Dark Espresso (`#33221F`)    | **13.23:1** | Pass (AAA)                           | Dark section & footer body text                                                                       |
| Antique Gold (`#C6A15B`)        | Dark Espresso (`#33221F`)    | **6.23:1**  | Pass (AA)                            | Selective highlights on dark surfaces                                                                 |
| Dark Espresso (`#33221F`)       | Antique Gold (`#C6A15B`)     | **6.23:1**  | Pass (AA)                            | Gold-accent button text                                                                               |
| Burnt Orange (`#D66A27`)        | Warm Ivory (`#F6EFE3`)       | **3.09:1**  | **Fail normal text** (Large/UI only) | **Forbidden** for body/small text; large display or non-text accents only                             |
| Dark Espresso (`#33221F`)       | Burnt Orange (`#D66A27`)     | **4.28:1**  | **Fail normal text**                 | **Forbidden** for small text                                                                          |
| Warm Ivory (`#F6EFE3`)          | Burnt Orange (`#D66A27`)     | **3.09:1**  | **Fail normal text**                 | **Forbidden** for small text                                                                          |
| Antique Gold (`#C6A15B`)        | Warm Ivory (`#F6EFE3`)       | **2.12:1**  | **FAIL**                             | **STRICTLY FORBIDDEN** for text or meaningful icons on Warm Ivory (decorative borders/hairlines only) |

---

## 3. Typography & Locale Font Switching

All fonts are self-hosted via `next/font/google` and attached as CSS variables on `<html lang={locale}>`:

- **English (`en`) & Afaan Oromo (`om`)**:
  - Headings (`--font-heading`): `Cormorant Garamond` (`line-height: 1.18`)
  - Body (`--font-body`): `Inter` (`line-height: 1.65`)
- **Amharic (`am`)**:
  - Headings (`--font-heading`): `Noto Serif Ethiopic` (`line-height: 1.32`)
  - Body (`--font-body`): `Noto Sans Ethiopic` (`line-height: 1.8`)

Ethiopic script has taller ascenders and descenders; `html[lang="am"]` automatically increases `--leading-body` (`1.8`) and `--leading-heading` (`1.32`) to prevent vertical clipping or crowding.

---

## 4. Layout, Spacing & Motion

- **Container widths**:
  - `narrow`: `48rem` (`768px`) — editorial articles, forms
  - `default`: `75rem` (`1200px`) — standard page sections
  - `wide`: `85rem` (`1360px`) — portfolio & gallery grids
- **Section rhythm**: Generous vertical padding (`py-16 md:py-24 lg:py-28`) with clear eyebrow → heading → intro hierarchy.
- **Touch targets**: Minimum `44px × 44px` on all interactive controls (`min-h-11 min-w-11`).
- **Motion**: Subtle fade and `8px` vertical slide-in transitions (`350ms ease-out`), disabled automatically under `@media (prefers-reduced-motion: reduce)`.

---

## Page Layout Style (December 2026)

Layout inspired by a reference website chosen by the owner. Colours, fonts, logo, photos and texts stay SEPHÉLIA's own.

- **Header**: translucent ivory bar. Its height is `--header-h`; page banners slide under it.
- **Banners**: `HeroSection` (homepage) and `PageHero` (all other pages): photo, dark overlay, curved bottom edge (`CurveEdge`). Use `compact` for lists and detail pages.
- **Sections**: `Section` has a centred small label, heading and intro. Alternate `soft` and `ivory`; use `dark` with `brand-pattern` for one band per page.
- **Surfaces**: `lift-card` (links, rises on hover), `float-card` (forms and boxes), `glass-panel` (on photos).
- **Decoration**: `brand-pattern` and `brand-pattern-light` are plain woven diamonds. Never add crosses or other religious symbols. `tilt-frame` puts two tilted outlines behind a photo.
- **Steps**: `StepGrid` for numbered steps.
- **Motion**: lift and scroll effects are switched off for visitors who prefer reduced motion.

### Responsive rules

- Phone (under 640px): card rows use `swipe-row`, buttons in banners are full width, form fields use 16px letters (no iPhone zoom).
- Phone and tablet (under 1024px): filter buttons use `filter-row` (one row, swipe).
- Smallest text on public pages is 12px. Tap areas are at least 44px high.
- Admin under 768px: 44px buttons, and the Actions column of wide tables stays visible.
