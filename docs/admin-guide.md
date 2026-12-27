# Administrator User Guide — SEPHÉLIA Orthodox Events

Welcome to the SEPHÉLIA Admin Dashboard (`/admin`). This guide is written for non-technical staff.

> [!NOTE]
> Your role determines which sidebar modules you see (`SUPER_ADMIN`, `CONTENT_ADMIN`, `PORTFOLIO_MANAGER`, `INQUIRY_MANAGER`).

---

## 1. Signing In & Security

1. Open `/admin/login` and enter your email and password.
2. On your first sign-in, you will be prompted to set a strong new password.
3. `[SCREENSHOT PLACEHOLDER – /admin/login and Dashboard overview]`

---

## 2. Dashboard (`/admin`)

- Shows live counts of **New Inquiries**, **Pending Invitation Orders**, **Draft Content**, and **Missing Translations**.

---

## 3. Pages (`/admin/pages`)

1. Select one of the 11 website pages, or click **New page** to make an extra page. An extra page is published at `/{language}/{address}`.
   When the text of a built-in page is empty, the website shows its designed standard text. Text you add appears as an extra part of the page.
2. Switch between the **EN | አማርኛ | Afaan Oromoo** tabs to edit titles, rich-text body, and SEO title/description.
3. Set the status to **Published** and click **Save Page**. An extra page needs English text before it can be published.
4. `[SCREENSHOT PLACEHOLDER – /admin/pages editor with locale tabs]`

---

## 4. Services (`/admin/services`)

1. Create or edit a service. Use the **Category** filter to find it.
2. Add summary, description, inclusions list, planning process steps, FAQs (`Question | Answer`, one per line) and hero image.
3. **Service Categories** (below the list): click **Edit** to change the title, description, photo and order in all three languages. **New Category** adds one; visitors see it when it has at least one published service. Only a category without services can be deleted.
4. `[SCREENSHOT PLACEHOLDER – /admin/services editor]`

---

## 5. Portfolio (`/admin/portfolio`)

1. **Add or edit:** choose the category and enter date, location, title, description and services (one service per line). The URL slug is made from the English title. The page shows which English fields are still empty.
2. **Photos and videos:** use **Upload Photos / Videos** or **Choose from Gallery**. Drag the files, or use the arrows, to change the order. The first photo is the cover.
3. **Client permission (two steps):** check **Client permission granted** and write the **Permission Note**. Then confirm the files: click **Client approved all files**, or click the permission text under one file. A project cannot be published while one file is still pending.
4. **Publish** saves and publishes. **Save Project** keeps the chosen status. If you later remove the permission of a file, that file is hidden from the public portfolio at once.
5. **Sort and filter:** in the list, use **Category**, **Client Permission**, **Status** and **Sort by** (category, event date, last changed).
6. `[SCREENSHOT PLACEHOLDER – /admin/portfolio permission checkbox]`

---

## 6. Media Gallery (`/admin/gallery`) & Bulk Import (`/admin/import`)

1. Upload images/videos via drag-and-drop in `/admin/gallery`, or batch-upload with default localized alt text in `/admin/import`.
2. Click any image to edit **EN / AM / OM alt text** or set its focal point. Files used anywhere on the website cannot be deleted until unlinked.
3. **Organize:** choose **Save in folder** when uploading. Filter by folder, photos only, videos only or permission, and search by tag.
4. **Replace File** removes the client permission, because the new file must be confirmed again. A file used outside the portfolio cannot be replaced: upload the new file and choose it on that page.
5. `[SCREENSHOT PLACEHOLDER – /admin/gallery grid and alt-text modal]`

---

## 7. Digital Invitations (`/admin/invitations`)

- **Templates tab**: Create/edit templates, choose brand theme tokens (`Warm Ivory & Royal Wine`, `Dark Espresso & Antique Gold`, `Royal Wine Header`), toggle slots, and preview live in EN/AM/OM.
- **Categories tab**: Translate the invitation categories.
- **Orders tab**: Review client design requests, attached couple photos, update status (`New → In Design → Proof Sent → Approved → Delivered`), add internal notes, and click **Create Invitation from Order**.
- **Client Invitations tab**: Edit couple names, date/time, church/venue, Google Maps link/coordinates, RSVP deadline, expiry date, download print-ready **QR PNG (1024px) / SVG**, and export **RSVP CSV**.
- `[SCREENSHOT PLACEHOLDER – /admin/invitations editor and RSVP table]`

---

## 8. Blog & Resources (`/admin/blog`)

1. Manage planning guides, printable checklists, articles, and FAQs. A resource needs text before it can be published.
2. `[SCREENSHOT PLACEHOLDER – /admin/blog editor]`

---

## 9. Inquiries (`/admin/inquiries`)

1. **Find:** search by name, phone, email, event or venue. Use **Sort by → Event type** to group the same events. **Filter** also has event type, form, assigned person and dates.
2. **Respond:** open an inquiry and use **Reply to Client**. When email is set up, the website sends the email and saves a copy in the notes. Otherwise the button opens your own email app or WhatsApp.
3. **Status:** `New → Contacted → Consultation Scheduled → Proposal Sent → Confirmed → Completed`, or `Cancelled`. You can go one step back to correct a mistake.
4. **Assign:** only staff whose role can open inquiries are in the list.
5. **Export CSV** saves exactly the inquiries your search and filters show.
6. **Invitation orders** (`/admin/invitations?tab=orders`): change the status, assign, create the invitation and copy its private link. Guests can open the link only after you publish the invitation.
7. **Client data:** **Anonymize & Archive** (inquiry), **Remove Client Details** (order) and **Delete** (one guest reply) are permanent. **Keep client data (days)** shows old finished inquiries; their details are removed only when you click the button. Content Admins cannot see or export guest replies.
8. `[SCREENSHOT PLACEHOLDER – /admin/inquiries detail workflow]`

---

## 10. Testimonials (`/admin/testimonials`) & Team (`/admin/team`)

- Only testimonials with **Consent Given** and **Approved** appear on the public site.
- `[SCREENSHOT PLACEHOLDER – /admin/testimonials]`

---

## 11. Languages (`/admin/languages`)

- Search any text of the website and change it in English, Amharic and Afaan Oromoo. The change is live at once. Clear a field to go back to the original text.
- Keep words in curly brackets, such as `{year}`, unchanged.
- View all items missing `am` or `om` translations and jump directly to their editors.
- `[SCREENSHOT PLACEHOLDER – /admin/languages]`

---

## 12. Users (`/admin/users`), SEO (`/admin/seo`), Settings (`/admin/settings`) & Launch Readiness (`/admin/launch-readiness`)

- **Users** (`SUPER_ADMIN`): Create staff accounts, assign roles, deactivate accounts, and trigger password resets.
- **SEO**: Set global fallback title/description, Google Search Console verification token, and **301 Redirects**.
- **Settings**: Update public phone, email, WhatsApp number, social URLs, studio address, GA4 ID and **budget ranges** (one per line). Values that are empty are not shown to visitors.
- **Launch Readiness** (`SUPER_ADMIN`): Run before launch to verify zero placeholders, zero missing permissions, and zero broken internal links.
- `[SCREENSHOT PLACEHOLDER – /admin/launch-readiness scorecard]`
