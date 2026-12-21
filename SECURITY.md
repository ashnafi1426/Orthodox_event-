# Security Policy — SEPHÉLIA Orthodox Events

## Supported Versions

| Version             | Supported |
| ------------------- | --------- |
| `main` (production) | Yes       |

## Reporting a Vulnerability

If you discover a security vulnerability in the SEPHÉLIA Orthodox Events platform, **do not** open a public issue. Please report it privately to the engineering lead or system administrator with:

- A clear description of the issue and affected route or module
- Steps to reproduce or proof-of-concept
- Potential impact on client PII, invitations, or admin access

We will acknowledge reports within 48 hours and coordinate a fix before public disclosure.

## Security Architecture Highlights

- Strict nonce-based Content Security Policy (CSP), HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
- Role-based access control (`SUPER_ADMIN`, `CONTENT_ADMIN`, `PORTFOLIO_MANAGER`, `INQUIRY_MANAGER`) enforced server-side on every admin route, API handler, and Server Action.
- Zod input validation on every mutation, Prisma parameterized queries, and server-side HTML sanitization (`sanitizeRichTextHtml`) to prevent XSS.
- Unguessable private invitation slugs (`noindex`, `X-Robots-Tag`), hashed IP storage (`sha256` with `AUTH_SECRET` salt), and consent-gated GA4 analytics.
