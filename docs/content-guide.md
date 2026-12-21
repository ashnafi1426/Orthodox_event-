# Content Preparation & Editorial Guide — SEPHÉLIA Orthodox Events

## 1. Brand & Editorial Standards

- **Tone**: Respectful, warm, editorial, and authentic to Ethiopian Orthodox traditions. Never use generic corporate-event clichés or decorative religious symbols/crosses as ornaments.
- **No Invented Facts**: Never publish unverified client names, testimonials, prices, addresses, or awards. Keep `[PLACEHOLDER – replace]` markers until verified copy is ready.
- **Clergy & Client Review**: All descriptions of Orthodox liturgical/ceremonial elements (Teklil, 40/80-day Baptism, Mahiber, Tezkar) must be reviewed by the brand owner and, where appropriate, clergy before publishing.

---

## 2. Photography Requirements

- **Allowed Formats**: `JPG`, `PNG`, `WebP`, `AVIF`. (SVG uploads are rejected for security.)
- **Maximum File Size**: **10 MB** per image. EXIF GPS/location metadata is stripped automatically on upload.
- **Recommended Dimensions & Aspect Ratios**:
  - **Hero / Full-Bleed Banners**: `1920 × 1080` px (`16:9` landscape)
  - **Service & Portfolio Cards**: `1200 × 900` px (`4:3` landscape)
  - **Team Portraits**: `800 × 1000` px (`4:5` portrait)
  - **Open Graph / Social Previews**: `1200 × 630` px
- **Naming Convention**: Use descriptive lowercase kebab-case filenames before uploading (e.g., `teklil-ceremony-addis-01.jpg`), never `IMG_4821.jpg`.
- **Alt Text**: Every uploaded image requires descriptive alt text in **English (`en`)**, **Amharic (`am`)**, and **Afaan Oromo (`om`)** in `/admin/gallery`.

---

## 3. Video Requirements

- **Allowed Formats**: `MP4`, `WebM` (max **200 MB**).
- **Poster Image Required**: Every video must have a high-resolution poster image (`1920 × 1080` JPG/WebP). On slow connections (`2G` / `Save-Data`) or when `prefers-reduced-motion` is enabled, visitors see the poster image automatically.
- **Audio**: Hero background videos are always muted and looped; content videos never autoplay with sound.

---

## 4. Client Permission Workflow (Portfolio & Testimonials)

1. Obtain written/recorded permission from the couple, family, or parish **before** uploading event photography.
2. In `/admin/portfolio/[id]`, check **Client Permission Granted** and record who gave permission and when in **Permission Note** (e.g., `"Written WhatsApp approval from bride & groom on 2026-11-15"`).
3. The system **blocks publishing** any portfolio project unless `clientPermissionGranted = true`.
4. In `/admin/testimonials/[id]`, both **Consent Given** and **Approved** must be checked before a testimonial appears publicly.

---

## 5. Multilingual Translation Workflow (`en`, `am`, `om`)

1. Author the canonical **English (`en`)** copy first.
2. Use `/admin/languages` to see every entity missing **Amharic (`am`)** or **Afaan Oromo (`om`)** translations.
3. Have native Amharic and Afaan Oromo reviewers verify all copy (including `docs/translation-review.md` and `docs/seo-strategy.md`) before launch.
4. Run `/admin/launch-readiness` (`SUPER_ADMIN`) to verify zero `[PLACEHOLDER` strings remain.
