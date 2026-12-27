# Placeholders Registry — SEPHÉLIA Orthodox Events

Information that only the client can give. **Rule**: never invent facts. Values marked `[PLACEHOLDER …]` or left empty are hidden from visitors; check progress in `/admin/launch-readiness`.

| ID     | Where to enter it                                | What is needed                                                                         | What visitors see until then                        |
| ------ | ------------------------------------------------ | -------------------------------------------------------------------------------------- | --------------------------------------------------- |
| PH-001 | `/admin/settings`                                | Address, phone, email, WhatsApp, Instagram, Facebook, TikTok                           | The rows are hidden; the contact form is offered    |
| PH-002 | `/admin/settings`                                | Budget ranges                                                                          | A free text field in the forms                      |
| PH-003 | `/admin/settings`                                | Google Analytics 4 ID                                                                  | No statistics and no cookie banner                  |
| PH-004 | Server settings (`RESEND_*`, `CONTACT_EMAIL_TO`) | Verified sender address for emails                                                     | Requests are saved in the admin; no emails are sent |
| PH-005 | `/admin/portfolio`                               | Real projects with client permission                                                   | Cards marked as samples                             |
| PH-006 | `/admin/testimonials`, `/admin/team`             | Genuine testimonials with consent; team members                                        | Testimonials are hidden; the team part has a note   |
| PH-007 | `/admin/services`                                | Real photographs for each service                                                      | The photo of the service category                   |
| PH-008 | `/admin/blog`                                    | "Ethiopian Orthodox Wedding Traditions" and "Cultural and Religious Event Information" | Both articles are hidden                            |

## Text That Needs Approval

| Text                                                             | Who should check it |
| ---------------------------------------------------------------- | ------------------- |
| About Us (story, meaning of the name, heritage, vision, mission) | Client              |
| Weddings and Orthodox Celebrations (cultural descriptions)       | Client and clergy   |
| Privacy Policy and Terms of Service (`prisma/content/pages.ts`)  | Lawyer              |
| All Amharic and Afaan Oromoo text (`docs/translation-review.md`) | Native speakers     |
| Services and planning guides (`prisma/content/*`)                | Client              |
