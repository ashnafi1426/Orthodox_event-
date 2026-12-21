# Database Architecture & ERD — SEPHÉLIA Orthodox Events

PostgreSQL 16+ schema managed with Prisma (`prisma/schema.prisma`).

## Key Design Decisions

- **IDs**: `cuid()` on all models.
- **Timestamps**: `createdAt` and `updatedAt` on every model.
- **Soft Deletes**: `deletedAt` nullable timestamp on all client-facing content and operational models.
- **Translations**: Dedicated `*Translation` tables keyed by `(entityId, locale)` where `locale` is `en | am | om`.
- **Consent & Publishing Guards**:
  - `PortfolioProject`: PostgreSQL `CHECK` constraint `PortfolioProject_publish_requires_permission` (`status <> 'PUBLISHED' OR clientPermissionGranted = true`).
  - `Testimonial`: PostgreSQL `CHECK` constraint `Testimonial_approved_requires_consent` (`approved = false OR consentGiven = true`).

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    AdminUser ||--o{ MediaAsset : "uploads"
    AdminUser ||--o{ InvitationOrder : "assigned"
    AdminUser ||--o{ Inquiry : "assigned"
    AdminUser ||--o{ InquiryNote : "authors"
    AdminUser ||--o{ InquiryStatusHistory : "changes"
    AdminUser ||--o{ AuditLog : "acts"

    Page ||--o{ PageTranslation : "has"

    ServiceCategory ||--o{ ServiceCategoryTranslation : "has"
    ServiceCategory ||--o{ Service : "contains"
    Service ||--o{ ServiceTranslation : "has"

    PortfolioProject ||--o{ ProjectTranslation : "has"
    PortfolioProject ||--o{ ProjectMedia : "displays"
    MediaAsset ||--o{ ProjectMedia : "linked_in"

    Testimonial ||--o{ TestimonialTranslation : "has"

    BlogCategory ||--o{ BlogCategoryTranslation : "has"
    BlogCategory ||--o{ BlogPost : "categorizes"
    BlogPost ||--o{ BlogPostTranslation : "has"

    InvitationCategory ||--o{ InvitationCategoryTranslation : "has"
    InvitationCategory ||--o{ InvitationTemplate : "contains"
    InvitationTemplate ||--o{ InvitationTemplateTranslation : "has"
    InvitationTemplate ||--o{ InvitationOrder : "ordered_for"
    InvitationTemplate ||--o{ Invitation : "renders"
    InvitationOrder ||--o{ Invitation : "fulfills"
    Invitation ||--o{ RsvpResponse : "collects"

    Inquiry ||--o{ InquiryNote : "has"
    Inquiry ||--o{ InquiryStatusHistory : "tracks"
```
