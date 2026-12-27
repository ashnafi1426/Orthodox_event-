# Data Subject Request (DSAR) & Privacy Operations — SEPHÉLIA

## 1. Exporting Client Data

1. **Inquiries**: Open `/admin/inquiries`, filter by client email/name/phone, and click **Export CSV** (`/api/admin/inquiries/export`, audited as `INQUIRY_EXPORTED`).
2. **Invitation Orders & RSVPs**: Open `/admin/invitations/[id]` and click **Export RSVP CSV** (Super Admin and Inquiry Manager only) (`/api/admin/invitations/[id]/rsvps/export`, audited as `INVITATION_RSVPS_EXPORTED`).

## 2. Deleting / Anonymizing Client Data

1. **Inquiries**: Open `/admin/inquiries/[id]` and run **Anonymize & Archive** (`anonymizeInquiryAction`). This replaces `fullName`, `email`, `phone`, `eventLocation`, `preferredVenue`, and `message` with redacted markers, deletes the staff notes and status notes, sets `deletedAt`, and writes an immutable `INQUIRY_ANONYMIZED` `AuditLog` entry.
2. **Invitation Orders**: Open `/admin/invitations/orders/[id]` and run **Remove Client Details** (`anonymizeInvitationOrderAction`). This removes the client's details, notes and order photos, turns off the invitation and deletes its guest replies.
3. **One guest reply**: Open the invitation editor and click **Delete** beside the reply (`deleteRsvpAction`).
4. **Other Photos**: Remove unused couple photos from `/admin/gallery` (or `invitation-orders` storage folder) via `StorageProvider.delete(...)`.

## 3. Data Retention

- Inquiry retention period is configurable in `/admin/inquiries` (`saveInquiryRetentionAction`, stored in `SiteSetting` key `inquiry_retention`). It is not automatic: staff click **Remove old client details** to anonymize completed and cancelled inquiries that have not changed during that period.
- IP addresses for rate limiting and RSVP duplicate protection are **never stored in plaintext**; only salted SHA-256 hashes (`hashClientIp`) are persisted.
