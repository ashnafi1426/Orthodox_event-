# Performance & Accessibility Report — SEPHÉLIA Orthodox Events

## 1. Architecture & Optimizations Implemented

### Server Components & Minimal Client JS

- All public pages (`/[locale]`, `/about`, `/services`, `/weddings`, `/orthodox-celebrations`, `/portfolio`, `/invitations`, `/resources`, `/contact`, `/privacy`, `/terms`, `/invite/[slug]`) are React Server Components by default.
- Interactive islands (`LanguageSwitcher`, `MobileMenu`, `Lightbox`, `WeddingInquiryForm`, `ContactInquiryForm`, `InvitationOrderForm`, `InviteRsvpForm`, `CookieConsentAndAnalytics`) are isolated Client Components.
- GA4 scripts are deferred (`strategy="afterInteractive"`) and never injected unless explicit cookie consent is granted.

### Image & Low-Bandwidth Video Pipeline (Ethiopia-Friendly)

- [SephImage.tsx](file:///c:/Users/Ashu/Desktop/event_project/Orthodox_event-/src/components/ui/SephImage.tsx): wraps `next/image` with AVIF/WebP (`next.config.ts`), Cloudinary `f_auto,q_auto`, responsive `sizes`, `loading="lazy"` on non-LCP images, and Warm Ivory blur placeholders.
- [SephVideo.tsx](file:///c:/Users/Ashu/Desktop/event_project/Orthodox_event-/src/components/ui/SephVideo.tsx): user-controlled player uses `preload="none"`; hero video falls back to a still `<SephImage>` when `prefers-reduced-motion: reduce`, `navigator.connection.saveData === true`, or `effectiveType` is `2g` / `slow-2g`.

> **Update 2026-12-25**: public pages are rendered for each request. The strict Content Security Policy needs a new nonce each time; pre-built pages had their scripts blocked in production. The cache tags below remain for later use.

### Fonts & ISR / Caching

- Self-hosted via `next/font/google` (`Cormorant Garamond`, `Inter`, `Noto Serif Ethiopic`, `Noto Sans Ethiopic`) with `display: "swap"` and Latin/Ethiopic subsetting in `src/app/[locale]/layout.tsx`.
- Content-type cache tags (`CACHE_TAGS` in [cache-tags.ts](file:///c:/Users/Ashu/Desktop/event_project/Orthodox_event-/src/lib/cache-tags.ts)) revalidated on-demand via `revalidateContentTag` from admin publish/save actions; CDN-friendly `Cache-Control` headers for `/brand/:path*` and immutable `/_next/static/*`.

### Lighthouse CI Configuration

- [lighthouserc.json](file:///c:/Users/Ashu/Desktop/event_project/Orthodox_event-/lighthouserc.json) defines mobile preset targets (`accessibility >= 0.90`, `seo >= 0.90`, `LCP <= 2500ms`, `CLS <= 0.10`) for Home, Services, Weddings, Portfolio, Invitations, and Private Invite pages.

---

## 2. Observed Verification Results

| Check                                              | Scope                                                                                                                                                                                | Result                                                                                                           |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **axe-core WCAG 2.2 AA** (`e2e/a11y-perf.spec.ts`) | `/en`, `/am`, `/om`, `/en/services`, `/en/weddings`, `/en/portfolio`, `/en/invitations`, `/en/resources`, `/en/contact`, `/en/invite/demo-teklil-2027-7f3a9c12e4b8` (390×844 mobile) | **0 violations** across all 10 routes                                                                            |
| **Mobile Overflow (`scrollWidth <= clientWidth`)** | All 10 routes above at 390×844 (plus 360×740 in `e2e/homepage.spec.ts`)                                                                                                              | **0 horizontal overflow**                                                                                        |
| **Cumulative Layout Shift (CLS)**                  | `/en` measured via `PerformanceObserver`                                                                                                                                             | **< 0.1** (passed)                                                                                               |
| **Keyboard Navigation & Amharic Rendering**        | Skip link (`#main-content`), `lang="am"` Ethiopic font + `leading-[1.8]`                                                                                                             | **Passed**                                                                                                       |
| **Lighthouse CI (`lhci autorun`)**                 | Throttled mobile run against production build                                                                                                                                        | Configured in `lighthouserc.json`; run `npx @lhci/cli autorun` in CI/staging after adding production photography |
