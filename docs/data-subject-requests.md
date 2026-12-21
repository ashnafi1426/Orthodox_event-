# Data Subject Request (DSAR) & Privacy Operations — SEPHÉLIA

## 1. Exporting Client Data

1. **Inquiries**: Open `/admin/inquiries`, filter by client email/name/phone, and click **Export CSV** (`/api/admin/inquiries/export`, audited as `INQUIRY_EXPORTED`).
2. **Invitation Orders & RSVPs**: Open `/admin/invitations/[id]` and click **Export RSVP CSV** (`/api/admin/invitations/[id]/rsvps/export`, audited as `INVITATION_RSVPS_EXPORTED`).

## 2. Deleting / Anonymizing Client Data

1. **Inquiries**: Open `/admin/inquiries/[id]` and run **Anonymize & Archive** (`anonymizeInquiryAction`). This replaces `fullName`, `email`, `phone`, `eventLocation`, `preferredVenue`, and `message` with redacted markers, sets `deletedAt`, and writes an immutable `INQUIRY_ANONYMIZED` `AuditLog` entry.
2. **Invitations & RSVPs**: Disable the invitation in `/admin/invitations/[id]` (`DISABLED`) and/or remove specific `RsvpResponse` rows via a verified admin DB operation logged in `AuditLog`.
3. **Uploaded Photos**: Remove unused couple photos from `/admin/gallery` (or `invitation-orders` storage folder) via `StorageProvider.delete(...)`.

## 3. Data Retention

- Inquiry retention period is configurable in `/admin/inquiries` (`saveInquiryRetentionAction`, stored in `SiteSetting` key `inquiry_retention`).
- IP addresses for rate limiting and RSVP duplicate protection are **never stored in plaintext**; only salted SHA-256 hashes (`hashClientIp`) are persisted.
