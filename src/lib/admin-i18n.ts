export type AdminLocale = "en" | "am" | "om";

export function normalizeAdminLocale(
  value: string | null | undefined
): AdminLocale {
  if (value === "am" || value === "om" || value === "en") return value;
  return "en";
}

export const ADMIN_TRANSLATIONS: Record<AdminLocale, Record<string, string>> = {
  en: {
    // Brand & Shell
    "brand.subtitle": "Orthodox Events",
    "shell.searchMenu": "Search menu or type /",
    "shell.searchPlaceholder": "Search...",
    "shell.section.menu": "Menu",
    "shell.section.access": "Administration",
    "shell.section.content": "Content",
    "shell.section.system": "System",
    "shell.viewOnly": "(view)",
    "shell.adminConsole": "Admin Console",
    "shell.changePassword": "Change Password",
    "shell.signOut": "Sign Out",
    "shell.systemOnline": "System Online",
    "shell.allRightsReserved": "All rights reserved",
    "shell.viewLiveSite": "Open Live Site",
    "shell.lang.en": "English",
    "shell.lang.am": "አማርኛ",
    "shell.lang.om": "Afaan Oromoo",

    // Roles
    "role.SUPER_ADMIN.title": "Super Administrator",
    "role.SUPER_ADMIN.short": "Super Admin",
    "role.CONTENT_ADMIN.title": "Content Administrator",
    "role.CONTENT_ADMIN.short": "Content Admin",
    "role.PORTFOLIO_MANAGER.title": "Portfolio Manager",
    "role.PORTFOLIO_MANAGER.short": "Portfolio Mgr",
    "role.INQUIRY_MANAGER.title": "Inquiry Manager",
    "role.INQUIRY_MANAGER.short": "Inquiry Mgr",

    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.pages": "Pages",
    "nav.services": "Services",
    "nav.portfolio": "Portfolio",
    "nav.gallery": "Gallery",
    "nav.invitations": "Invitations",
    "nav.blog": "Blog / Resources",
    "nav.inquiries": "Inquiries",
    "nav.testimonials": "Testimonials",
    "nav.team": "Team",
    "nav.languages": "Languages",
    "nav.seo": "SEO",
    "nav.import": "Import Content",
    "nav.users": "Users & Roles",
    "nav.roles": "Role Management",
    "nav.permissions": "Permissions",
    "nav.settings": "Settings",
    "nav.launchReadiness": "Launch Check",
    "nav.audit": "Audit Log",

    // Common UI
    "common.all": "All",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.hideFilter": "Hide Filter",
    "common.resetFilters": "Reset Filters",
    "common.refresh": "Refresh",
    "common.actions": "Actions",
    "common.status": "Status",
    "common.published": "Published",
    "common.draft": "Draft",
    "common.drafts": "Drafts",
    "common.active": "Active",
    "common.inactive": "Inactive",
    "common.view": "View",
    "common.edit": "Edit",
    "common.delete": "Delete",
    "common.save": "Save Changes",
    "common.saving": "Saving...",
    "common.cancel": "Cancel",
    "common.created": "Created",
    "common.updated": "Updated",
    "common.locales": "Locales",
    "common.category": "Category",
    "common.title": "Title",
    "common.slug": "Slug",
    "common.order": "Order",
    "common.featured": "Featured",
    "common.viewAll": "View all",
    "common.noResults": "No results found",

    // Dashboard
    "dash.superAdminTitle": "Administrator Dashboard",
    "dash.superAdminSubtitle":
      "Real-time overview of inquiries, portfolio approvals, published content, and team operations.",
    "dash.contentAdminTitle": "Content Administrator Dashboard",
    "dash.contentAdminSubtitle":
      "Manage multilingual pages, services, blog articles, testimonials, and invitation templates.",
    "dash.portfolioMgrTitle": "Portfolio Manager Dashboard",
    "dash.portfolioMgrSubtitle":
      "Curate featured event showcases, upload event photography, and manage client media permissions.",
    "dash.inquiryMgrTitle": "Inquiry Manager Dashboard",
    "dash.inquiryMgrSubtitle":
      "Track consultation requests, assign team members, and manage client invitation orders.",
    "dash.refresh": "Refresh",
    "dash.newProject": "New Project",
    "dash.newPage": "New Page",
    "dash.uploadMedia": "Upload Media",
    "dash.viewInquiries": "View Inquiries",
    "dash.kpi.newInquiries": "New Inquiries",
    "dash.kpi.unassigned": "unassigned",
    "dash.kpi.publishedPages": "Published Pages",
    "dash.kpi.drafts": "drafts",
    "dash.kpi.portfolioProjects": "Portfolio Projects",
    "dash.kpi.mediaAwaiting": "media awaiting approval",
    "dash.kpi.activeUsers": "Active Users",
    "dash.kpi.acrossRoles": "Across 4 admin roles",
    "dash.pipeline.title": "Inquiry pipeline",
    "dash.pipeline.subtitle": "Live distribution across consultation stages",
    "dash.activity.title": "Recent activity",
    "dash.activity.subtitle": "Latest audit trail events",
    "dash.activity.empty": "No recent activity logged yet.",

    // Pages
    "pages.title": "Pages",
    "pages.subtitle":
      "Manage public page copy, headings, and multilingual translations.",
    "pages.new": "New Page",
    "pages.emptyTitle": "No pages found",

    // Services
    "services.title": "Services Management",
    "services.subtitle":
      "Manage service categories, inclusions, planning steps, FAQs, and cover images.",
    "services.new": "New Service",
    "services.kpi.total": "Total Services",
    "services.kpi.published": "Published",
    "services.kpi.drafts": "Drafts",
    "services.searchPlaceholder": "Search by title or slug...",
    "services.col.service": "Service",

    // Portfolio
    "portfolio.title": "Portfolio Management",
    "portfolio.subtitle":
      "Manage portfolio projects and verify written client permission before publishing.",
    "portfolio.new": "New Project",
    "portfolio.kpi.total": "Total Projects",
    "portfolio.kpi.published": "Published",
    "portfolio.kpi.awaitingConsent": "Awaiting Consent",

    // Gallery
    "gallery.title": "Media & Gallery",
    "gallery.subtitle":
      "Upload event photography, edit multilingual alt text, and approve media for public display.",
    "gallery.upload": "Upload Media",

    // Invitations
    "invitations.title": "Digital Invitations",
    "invitations.subtitle":
      "Manage invitation templates, categories, client design orders, and live RSVP invitations.",
    "invitations.publicGallery": "Public Gallery",
    "invitations.kpi.templates": "Templates",
    "invitations.kpi.categories": "Categories",
    "invitations.kpi.orders": "Design Orders",
    "invitations.kpi.clientInvitations": "Client Invitations",
    "invitations.tab.templates": "Templates",
    "invitations.tab.categories": "Categories",
    "invitations.tab.orders": "Orders",
    "invitations.tab.clientInvitations": "Client Invitations",

    // Blog
    "blog.title": "Blog & Resources",
    "blog.subtitle": "Manage articles, planning guides, checklists, and FAQs.",
    "blog.new": "New Article",
    "blog.emptyTitle": "No resources yet",

    // Inquiries Workbench
    "inq.title": "Inquiries & Consultations",
    "inq.subtitle":
      "Track every consultation request from New to Completed, assign staff, and export reports.",
    "inq.kpi.total": "Total Inquiries",
    "inq.kpi.new": "New Requests",
    "inq.kpi.confirmed": "Confirmed Events",
    "inq.searchPlaceholder": "Search name, phone, email, event, venue...",
    "inq.sortBy": "Sort by",
    "inq.sort.newest": "Newest first",
    "inq.sort.oldest": "Oldest first",
    "inq.sort.eventDate": "Event date",
    "inq.filter": "Filter",
    "inq.reset": "Reset Filters",
    "inq.exportCsv": "Export CSV",
    "inq.all": "All",
    "inq.unassigned": "Unassigned",
    "inq.emptyTitle": "No inquiries match your filters",
    "inq.emptySubtitle":
      "Submitted wedding and contact inquiries will appear here.",
    "inq.col.client": "Client",
    "inq.col.event": "Event",
    "inq.col.date": "Date",
    "inq.col.guests": "Guests",
    "inq.col.status": "Status",
    "inq.col.assigned": "Assigned",
    "inq.col.submitted": "Submitted",
    "inq.col.actions": "Actions",
    "inq.action.quickManage": "View & Quick Manage",
    "inq.action.fullDetails": "Full Details & Reply",
    "inq.action.call": "Call",
    "inq.action.email": "Email",
    "inq.action.delete": "Delete",
    "inq.modal.title": "Quick Inquiry Details",
    "inq.modal.phone": "Phone",
    "inq.modal.email": "Email",
    "inq.modal.venue": "Venue / Location",
    "inq.modal.budget": "Budget",
    "inq.modal.status": "Status",
    "inq.modal.assignedStaff": "Assigned to",
    "inq.modal.internalNotes": "Internal Notes",
    "inq.modal.notesPlaceholder": "Add internal follow-up notes...",
    "inq.modal.save": "Save Changes",
    "inq.modal.saving": "Saving...",
    "inq.modal.openFull": "Open Full Details, Reply & History",
    "inq.calendar.title": "Booking Calendar",
    "inq.calendar.subtitle": "Upcoming event dates & inquiry schedule",

    // Inquiry Statuses
    "status.NEW": "New",
    "status.CONTACTED": "Contacted",
    "status.CONSULTATION_SCHEDULED": "Consultation Scheduled",
    "status.PROPOSAL_SENT": "Proposal Sent",
    "status.CONFIRMED": "Confirmed",
    "status.COMPLETED": "Completed",
    "status.CANCELLED": "Cancelled",

    // Testimonials
    "testimonials.title": "Testimonials",
    "testimonials.subtitle":
      "Only approved testimonials with verified client consent are shown publicly.",
    "testimonials.kpi.total": "Total Testimonials",
    "testimonials.kpi.approved": "Approved",
    "testimonials.kpi.pending": "Pending Review",
    "testimonials.emptyTitle": "No testimonials yet",

    // Team
    "team.title": "Team Members",
    "team.subtitle":
      "Manage leadership profiles, roles, and multilingual bios.",
    "team.new": "Add Member",
    "team.emptyTitle": "No team members yet",

    // Languages
    "languages.title": "Languages & Translations",
    "languages.subtitle":
      "Monitor English, Amharic (አማርኛ), and Afaan Oromoo translation completeness across all content.",

    // SEO
    "seo.title": "SEO & Metadata",
    "seo.subtitle":
      "Manage page titles, meta descriptions, and search visibility across locales.",

    // Import
    "import.title": "Import Content",
    "import.subtitle":
      "Bulk import structured pages, services, and translations.",

    // Users, Roles, Permissions
    "users.title": "User & Role Management",
    "users.subtitle":
      "Manage administrator accounts, staff roles, sessions, and system access.",
    "roles.title": "Role Management",
    "roles.subtitle":
      "Inspect role capabilities and assign permissions across admin teams.",
    "permissions.title": "Permissions Matrix",
    "permissions.subtitle":
      "Fine-tune read, create, update, and delete permissions per role.",

    // Settings, Launch, Audit
    "settings.title": "System Settings",
    "settings.subtitle":
      "Configure site preferences, notifications, and security policies.",
    "launch.title": "Launch Readiness Check",
    "launch.subtitle":
      "Verify content completeness, permissions, and production configuration.",
    "audit.title": "Audit Log",
    "audit.subtitle":
      "Immutable trail of administrative actions, logins, and content changes.",

    // Table & Actions
    "table.searchPlaceholder": "Search by title or slug...",
    "table.allStatuses": "All Statuses",
    "table.approved": "Approved",
    "table.pending": "Pending",
    "table.scheduled": "Scheduled",
    "table.archived": "Archived",

    // Users Manager
    "users.searchPlaceholder": "Search staff by name or email...",
    "users.inviteUser": "Invite User",
    "users.col.fullName": "Full Name",
    "users.col.email": "Email Address",
    "users.col.role": "Role",
    "users.col.lastLogin": "Last Login",
    "users.you": "You",

    // Forbidden
    "forbidden.code": "403 — Access Denied",
    "forbidden.title": "You do not have permission to access this module.",
    "forbidden.subtitle":
      "Contact a Super Admin if you believe your role requires access.",
    "forbidden.back": "Return to Dashboard",

    // Languages Dashboard
    "langDash.textsTitle": "Website Texts",
    "langDash.textsSubtitle":
      "Search for any menu item, button, heading or sentence on the website and change it in all three languages.",
    "langDash.searchPlaceholder":
      "Type part of the text you see on the website",
    "langDash.allSections": "All sections",
    "langDash.onlyEdited": "Only texts you changed",
    "langDash.textsFound": "texts found",
    "langDash.changed": "Changed",
    "langDash.showMore": "Show More",
    "langDash.restoreOriginal": "Restore Original",
    "langDash.saveText": "Save Text",
    "langDash.missingTitle": "Missing Translations",
    "langDash.missingSubtitle":
      "Visitors see English for content that is not translated yet.",
    "langDash.allLanguages": "All languages",
    "langDash.missingEn": "Missing English",
    "langDash.missingAm": "Missing አማርኛ",
    "langDash.missingOm": "Missing Afaan Oromoo",
    "langDash.allTranslated": "Everything is translated.",
    "langDash.colType": "Type",
    "langDash.colItem": "Item",
    "langDash.colMissing": "Missing",
    "langDash.colAction": "Action",
    "langDash.translate": "Translate",

    // Invitations Templates
    "invTpl.searchPlaceholder": "Search templates...",
    "invTpl.uploadTemplate": "Upload Template",
    "invTpl.newTemplate": "New Template",
    "invTpl.colTemplate": "Template",
    "invTpl.colLocales": "Locales",
    "invTpl.colOrders": "Orders",
    "invitations.col.invitation": "Invitation",
    "invitations.col.rsvps": "RSVPs",
    "invitations.col.assignee": "Assignee",
    "invitations.applyFilter": "Apply Filter",
    "invitations.searchOrders": "Search client name, email, or phone...",

    // Language Dashboard Sections
    "langDash.section.common": "Shared buttons & labels",
    "langDash.section.nav": "Main menu",
    "langDash.section.home": "Homepage",
    "langDash.section.about": "About Us",
    "langDash.section.services": "Our Services",
    "langDash.section.celebrations": "Orthodox Celebrations",
    "langDash.section.weddings": "Weddings",
    "langDash.section.portfolio": "Our Portfolio",
    "langDash.section.invitations": "Digital Invitations",
    "langDash.section.invite": "Guest invitation page & RSVP",
    "langDash.section.resources": "Resources",
    "langDash.section.contact": "Contact Us",
    "langDash.section.forms": "Inquiry forms",
    "langDash.section.errors": "Error messages",
    "langDash.section.footer": "Footer",
    "langDash.section.consent": "Cookie notice",
    "langDash.section.seo": "Search engine texts",
  },
  am: {
    // Brand & Shell
    "brand.subtitle": "የኦርቶዶክስ ዝግጅቶች",
    "shell.searchMenu": "ምናሌ ፈልግ ወይም / ይጫኑ",
    "shell.searchPlaceholder": "ፈልግ...",
    "shell.section.menu": "ምናሌ",
    "shell.section.access": "አስተዳደር",
    "shell.section.content": "ይዘት",
    "shell.section.system": "ሲስተም",
    "shell.viewOnly": "(እይታ ብቻ)",
    "shell.adminConsole": "የአስተዳዳሪ ፓነል",
    "shell.changePassword": "የይለፍ ቃል ቀይር",
    "shell.signOut": "ውጣ",
    "shell.systemOnline": "ሲስተሙ በመስመር ላይ ነው",
    "shell.allRightsReserved": "መብቱ በህግ የተጠበቀ ነው",
    "shell.viewLiveSite": "ዋናውን ድረ-ገጽ ክፈት",
    "shell.lang.en": "English",
    "shell.lang.am": "አማርኛ",
    "shell.lang.om": "Afaan Oromoo",

    // Roles
    "role.SUPER_ADMIN.title": "ዋና አስተዳዳሪ",
    "role.SUPER_ADMIN.short": "ዋና አስተዳዳሪ",
    "role.CONTENT_ADMIN.title": "የይዘት አስተዳዳሪ",
    "role.CONTENT_ADMIN.short": "የይዘት አስተዳዳሪ",
    "role.PORTFOLIO_MANAGER.title": "የፖርትፎሊዮ አስተዳዳሪ",
    "role.PORTFOLIO_MANAGER.short": "ፖርትፎሊዮ አስተዳዳሪ",
    "role.INQUIRY_MANAGER.title": "የጥያቄዎች አስተዳዳሪ",
    "role.INQUIRY_MANAGER.short": "የጥያቄ አስተዳዳሪ",

    // Navigation
    "nav.dashboard": "ዳሽቦርድ",
    "nav.pages": "ገጾች",
    "nav.services": "አገልግሎቶች",
    "nav.portfolio": "ፖርትፎሊዮ",
    "nav.gallery": "ጋለሪ",
    "nav.invitations": "ዲጂታል ጥሪዎች",
    "nav.blog": "ብሎግ / መርጃዎች",
    "nav.inquiries": "ጥያቄዎች",
    "nav.testimonials": "ምስክርነቶች",
    "nav.team": "ቡድን",
    "nav.languages": "ቋንቋዎች",
    "nav.seo": "SEO",
    "nav.import": "ይዘት አስገባ",
    "nav.users": "ተጠቃሚዎች እና ሚናዎች",
    "nav.roles": "የሚና አስተዳደር",
    "nav.permissions": "ፈቃዶች",
    "nav.settings": "ቅንብሮች",
    "nav.launchReadiness": "የጅምር ዝግጁነት",
    "nav.audit": "የኦዲት መዝገብ",

    // Common UI
    "common.all": "ሁሉም",
    "common.search": "ፈልግ",
    "common.filter": "ማጣሪያ",
    "common.hideFilter": "ማጣሪያ ደብቅ",
    "common.resetFilters": "ማጣሪያ አጽዳ",
    "common.refresh": "አድስ",
    "common.actions": "ድርጊቶች",
    "common.status": "ሁኔታ",
    "common.published": "የታተመ",
    "common.draft": "ረቂቅ",
    "common.drafts": "ረቂቆች",
    "common.active": "ንቁ",
    "common.inactive": "ያልተንቀሳቀሰ",
    "common.view": "ይመልከቱ",
    "common.edit": "አርትዕ",
    "common.delete": "ሰርዝ",
    "common.save": "ለውጦችን አስቀምጥ",
    "common.saving": "በማስቀመጥ ላይ...",
    "common.cancel": "ተወው",
    "common.created": "ተፈጥሯል",
    "common.updated": "ተዘምኗል",
    "common.locales": "ቋንቋዎች",
    "common.category": "ምድብ",
    "common.title": "ርዕስ",
    "common.slug": "መለያ (Slug)",
    "common.order": "ቅደም ተከተል",
    "common.featured": "ተለይቶ የቀረበ",
    "common.viewAll": "ሁሉንም ይመልከቱ",
    "common.noResults": "ምንም ውጤት አልተገኘም",

    // Dashboard
    "dash.superAdminTitle": "የአስተዳዳሪ ዳሽቦርድ",
    "dash.superAdminSubtitle":
      "የጥያቄዎች፣ የፖርትፎሊዮ ፈቃዶች፣ የታተሙ ይዘቶች እና የቡድን ስራዎች ቀጥታ እይታ።",
    "dash.contentAdminTitle": "የይዘት አስተዳዳሪ ዳሽቦርድ",
    "dash.contentAdminSubtitle":
      "ባለብዙ ቋንቋ ገጾችን፣ አገልግሎቶችን፣ ጽሑፎችን፣ ምስክርነቶችን እና የጥሪ ቅጾችን ያስተዳድሩ።",
    "dash.portfolioMgrTitle": "የፖርትፎሊዮ አስተዳዳሪ ዳሽቦርድ",
    "dash.portfolioMgrSubtitle":
      "የተመረጡ ዝግጅቶችን ያደራጁ፣ ፎቶዎችን ይስቀሉ እና የደንበኛ ፈቃዶችን ያስተዳድሩ።",
    "dash.inquiryMgrTitle": "የጥያቄዎች አስተዳዳሪ ዳሽቦርድ",
    "dash.inquiryMgrSubtitle":
      "የምክክር ጥያቄዎችን ይከታተሉ፣ ባለሙያ ይመድቡ እና የጥሪ ትዕዛዞችን ያስተዳድሩ።",
    "dash.refresh": "አድስ",
    "dash.newProject": "አዲስ ፕሮጀክት",
    "dash.newPage": "አዲስ ገጽ",
    "dash.uploadMedia": "ሚዲያ ስቀል",
    "dash.viewInquiries": "ጥያቄዎችን ይመልከቱ",
    "dash.kpi.newInquiries": "አዲስ ጥያቄዎች",
    "dash.kpi.unassigned": "ያልተመደቡ",
    "dash.kpi.publishedPages": "የታተሙ ገጾች",
    "dash.kpi.drafts": "ረቂቆች",
    "dash.kpi.portfolioProjects": "የፖርትፎሊዮ ፕሮጀክቶች",
    "dash.kpi.mediaAwaiting": "ፈቃድ የሚጠብቁ ሚዲያዎች",
    "dash.kpi.activeUsers": "ንቁ ተጠቃሚዎች",
    "dash.kpi.acrossRoles": "በ4 የአስተዳደር ሚናዎች",
    "dash.pipeline.title": "የጥያቄዎች ሂደት",
    "dash.pipeline.subtitle": "በምክክር ደረጃዎች የቀጥታ ስርጭት",
    "dash.activity.title": "የቅርብ ጊዜ እንቅስቃሴ",
    "dash.activity.subtitle": "የቅርብ ጊዜ የኦዲት መዝገብ ክስተቶች",
    "dash.activity.empty": "እስካሁን ምንም እንቅስቃሴ አልተመዘገበም።",

    // Pages
    "pages.title": "ገጾች",
    "pages.subtitle": "የህዝብ ገጽ ጽሑፎችን፣ ርዕሶችን እና ባለብዙ ቋንቋ ትርጉሞችን ያስተዳድሩ።",
    "pages.new": "አዲስ ገጽ",
    "pages.emptyTitle": "ምንም ገጽ አልተገኘም",

    // Services
    "services.title": "የአገልግሎቶች አስተዳደር",
    "services.subtitle":
      "የአገልግሎት ምድቦችን፣ አካታቾችን፣ የእቅድ ደረጃዎችን፣ ጥያቄና መልሶችን እና ፎቶዎችን ያስተዳድሩ።",
    "services.new": "አዲስ አገልግሎት",
    "services.kpi.total": "ጠቅላላ አገልግሎቶች",
    "services.kpi.published": "የታተሙ",
    "services.kpi.drafts": "ረቂቆች",
    "services.searchPlaceholder": "በርዕስ ወይም በመለያ ይፈልጉ...",
    "services.col.service": "አገልግሎት",

    // Portfolio
    "portfolio.title": "የፖርትፎሊዮ አስተዳደር",
    "portfolio.subtitle":
      "የፖርትፎሊዮ ፕሮጀክቶችን ያስተዳድሩ እና ከማተምዎ በፊት የደንበኛ የጽሑፍ ፈቃድ ያረጋግጡ።",
    "portfolio.new": "አዲስ ፕሮጀክት",
    "portfolio.kpi.total": "ጠቅላላ ፕሮጀክቶች",
    "portfolio.kpi.published": "የታተሙ",
    "portfolio.kpi.awaitingConsent": "ፈቃድ የሚጠብቁ",

    // Gallery
    "gallery.title": "ሚዲያ እና ጋለሪ",
    "gallery.subtitle":
      "የዝግጅት ፎቶዎችን ይስቀሉ፣ ባለብዙ ቋንቋ መግለጫዎችን ያርትዑ እና ለህዝብ እይታ ያጽድቁ።",
    "gallery.upload": "ሚዲያ ስቀል",

    // Invitations
    "invitations.title": "ዲጂታል ጥሪዎች",
    "invitations.subtitle":
      "የጥሪ ቅጾችን፣ ምድቦችን፣ የደንበኛ ትዕዛዞችን እና የRSVP ግብዣዎችን ያስተዳድሩ።",
    "invitations.publicGallery": "የህዝብ ጋለሪ",
    "invitations.kpi.templates": "ቅጾች",
    "invitations.kpi.categories": "ምድቦች",
    "invitations.kpi.orders": "የዲዛይን ትዕዛዞች",
    "invitations.kpi.clientInvitations": "የደንበኛ ጥሪዎች",
    "invitations.tab.templates": "ቅጾች",
    "invitations.tab.categories": "ምድቦች",
    "invitations.tab.orders": "ትዕዛዞች",
    "invitations.tab.clientInvitations": "የደንበኛ ጥሪዎች",

    // Blog
    "blog.title": "ብሎግ እና መርጃዎች",
    "blog.subtitle": "ጽሑፎችን፣ የእቅድ መመሪያዎችን፣ ዝርዝሮችን እና ጥያቄና መልሶችን ያስተዳድሩ።",
    "blog.new": "አዲስ ጽሑፍ",
    "blog.emptyTitle": "እስካሁን ምንም መርጃ የለም",

    // Inquiries Workbench
    "inq.title": "ጥያቄዎች እና ምክክሮች",
    "inq.subtitle":
      "እያንዳንዱን የምክክር ጥያቄ ከአዲስ እስከ የተጠናቀቀ ይከታተሉ፣ ባለሙያ ይመድቡ እና ሪፖርት ያውጡ።",
    "inq.kpi.total": "ጠቅላላ ጥያቄዎች",
    "inq.kpi.new": "አዲስ ጥያቄዎች",
    "inq.kpi.confirmed": "የተረጋገጡ ዝግጅቶች",
    "inq.searchPlaceholder": "በስም፣ ስልክ፣ ኢሜይል፣ ዝግጅት ወይም ቦታ ይፈልጉ...",
    "inq.sortBy": "ቅደም ተከተል",
    "inq.sort.newest": "አዲስ በመጀመሪያ",
    "inq.sort.oldest": "የቆየ በመጀመሪያ",
    "inq.sort.eventDate": "የዝግጅት ቀን",
    "inq.filter": "ማጣሪያ",
    "inq.reset": "ማጣሪያ አጽዳ",
    "inq.exportCsv": "CSV አውርድ",
    "inq.all": "ሁሉም",
    "inq.unassigned": "ያልተመደበ",
    "inq.emptyTitle": "ምንም ጥያቄ አልተገኘም",
    "inq.emptySubtitle": "የተላኩ የሰርግ እና የመገናኛ ጥያቄዎች እዚህ ይታያሉ።",
    "inq.col.client": "ደንበኛ",
    "inq.col.event": "ዝግጅት",
    "inq.col.date": "ቀን",
    "inq.col.guests": "እንግዶች",
    "inq.col.status": "ሁኔታ",
    "inq.col.assigned": "የተመደበ",
    "inq.col.submitted": "የተላከበት",
    "inq.col.actions": "ድርጊቶች",
    "inq.action.quickManage": "ፈጣን እይታ እና አስተዳደር",
    "inq.action.fullDetails": "ሙሉ ዝርዝር እና መልስ",
    "inq.action.call": "ይደውሉ",
    "inq.action.email": "ኢሜይል",
    "inq.action.delete": "ሰርዝ",
    "inq.modal.title": "ፈጣን የጥያቄ ዝርዝር",
    "inq.modal.phone": "ስልክ",
    "inq.modal.email": "ኢሜይል",
    "inq.modal.venue": "ቦታ / አዳራሽ",
    "inq.modal.budget": "በጀት",
    "inq.modal.status": "ሁኔታ",
    "inq.modal.assignedStaff": "የተመደበ ባለሙያ",
    "inq.modal.internalNotes": "የውስጥ ማስታወሻ",
    "inq.modal.notesPlaceholder": "የውስጥ ክትትል ማስታወሻ ያክሉ...",
    "inq.modal.save": "ለውጦችን አስቀምጥ",
    "inq.modal.saving": "በማስቀመጥ ላይ...",
    "inq.modal.openFull": "ሙሉ ዝርዝር፣ መልስ እና ታሪክ ክፈት",
    "inq.calendar.title": "የቦታ ማስያዣ ቀን መቁጠሪያ",
    "inq.calendar.subtitle": "መጪ የዝግጅት ቀናት እና የጥያቄ መርሃግብር",

    // Inquiry Statuses
    "status.NEW": "አዲስ",
    "status.CONTACTED": "ተገናኝቷል",
    "status.CONSULTATION_SCHEDULED": "ምክክር ተይዟል",
    "status.PROPOSAL_SENT": "ፕሮፖዛል ተልኳል",
    "status.CONFIRMED": "ተረጋግጧል",
    "status.COMPLETED": "ተጠናቋል",
    "status.CANCELLED": "ተሰርዟል",

    // Testimonials
    "testimonials.title": "ምስክርነቶች",
    "testimonials.subtitle": "በደንበኛ ፈቃድ የጸደቁ ምስክርነቶች ብቻ በይፋ ይታያሉ።",
    "testimonials.kpi.total": "ጠቅላላ ምስክርነቶች",
    "testimonials.kpi.approved": "የጸደቁ",
    "testimonials.kpi.pending": "ግምገማ የሚጠብቁ",
    "testimonials.emptyTitle": "እስካሁን ምንም ምስክርነት የለም",

    // Team
    "team.title": "የቡድን አባላት",
    "team.subtitle": "የአመራር መገለጫዎችን፣ ሚናዎችን እና ባለብዙ ቋንቋ መግለጫዎችን ያስተዳድሩ።",
    "team.new": "አባል ጨምር",
    "team.emptyTitle": "እስካሁን ምንም የቡድን አባል የለም",

    // Languages
    "languages.title": "ቋንቋዎች እና ትርጉሞች",
    "languages.subtitle":
      "በሁሉም ይዘቶች ላይ የእንግሊዝኛ፣ የአማርኛ እና የአፋን ኦሮሞ ትርጉም ሙሉነትን ይከታተሉ።",

    // SEO
    "seo.title": "SEO እና ሜታዳታ",
    "seo.subtitle": "በሁሉም ቋንቋዎች የገጽ ርዕሶችን፣ መግለጫዎችን እና የፍለጋ ታይነትን ያስተዳድሩ።",

    // Import
    "import.title": "ይዘት አስገባ",
    "import.subtitle": "ገጾችን፣ አገልግሎቶችን እና ትርጉሞችን በጅምላ ያስገቡ።",

    // Users, Roles, Permissions
    "users.title": "የተጠቃሚ እና የሚና አስተዳደር",
    "users.subtitle":
      "የአስተዳዳሪ መለያዎችን፣ የሰራተኛ ሚናዎችን፣ ክፍለ ጊዜዎችን እና የሲስተም መዳረሻን ያስተዳድሩ።",
    "roles.title": "የሚና አስተዳደር",
    "roles.subtitle": "በአስተዳደር ቡድኖች ውስጥ የሚና አቅሞችን እና ፈቃዶችን ያስተዳድሩ።",
    "permissions.title": "የፈቃዶች ሰንጠረዥ",
    "permissions.subtitle":
      "ለእያንዳንዱ ሚና የንባብ፣ የመፍጠር፣ የማዘመን እና የመሰረዝ ፈቃዶችን ያስተካክሉ።",

    // Settings, Launch, Audit
    "settings.title": "የሲስተም ቅንብሮች",
    "settings.subtitle": "የድረ-ገጽ ምርጫዎችን፣ ማሳወቂያዎችን እና የደህንነት ፖሊሲዎችን ያዋቅሩ።",
    "launch.title": "የጅምር ዝግጁነት ፍተሻ",
    "launch.subtitle": "የይዘት ሙሉነትን፣ ፈቃዶችን እና የምርት ውቅርን ያረጋግጡ።",
    "audit.title": "የኦዲት መዝገብ",
    "audit.subtitle": "የአስተዳደር ድርጊቶች፣ መግቢያዎች እና የይዘት ለውጦች መዝገብ።",

    // Table & Actions
    "table.searchPlaceholder": "በርዕስ ወይም በመለያ ይፈልጉ...",
    "table.allStatuses": "ሁሉም ሁኔታዎች",
    "table.approved": "የጸደቀ",
    "table.pending": "በመጠባበቅ ላይ",
    "table.scheduled": "የተያዘ",
    "table.archived": "በማህደር የተቀመጠ",

    // Users Manager
    "users.searchPlaceholder": "ሰራተኛን በስም ወይም በኢሜይል ይፈልጉ...",
    "users.inviteUser": "ተጠቃሚ ጋብዝ",
    "users.col.fullName": "ሙሉ ስም",
    "users.col.email": "ኢሜይል",
    "users.col.role": "ሚና",
    "users.col.lastLogin": "የመጨረሻ መግቢያ",
    "users.you": "እርስዎ",

    // Forbidden
    "forbidden.code": "403 — መዳረሻ ተከልክሏል",
    "forbidden.title": "ይህን ክፍል ለመድረስ ፈቃድ የለዎትም።",
    "forbidden.subtitle": "ሚናዎ መዳረሻ የሚያስፈልገው ከሆነ ዋና አስተዳዳሪን ያነጋግሩ።",
    "forbidden.back": "ወደ ዳሽቦርድ ተመለስ",

    // Languages Dashboard
    "langDash.textsTitle": "የድረ-ገጽ ጽሑፎች",
    "langDash.textsSubtitle":
      "በድረ-ገጹ ላይ ያለውን ማንኛውንም ምናሌ፣ አዝራር፣ ርዕስ ወይም ዓረፍተ ነገር ይፈልጉ እና በሦስቱም ቋንቋዎች ይቀይሩ።",
    "langDash.searchPlaceholder": "በድረ-ገጹ ላይ የሚያዩትን ጽሑፍ ክፍል ይጻፉ",
    "langDash.allSections": "ሁሉም ክፍሎች",
    "langDash.onlyEdited": "የቀየሩት ጽሑፎች ብቻ",
    "langDash.textsFound": "ጽሑፎች ተገኝተዋል",
    "langDash.changed": "ተቀይሯል",
    "langDash.showMore": "ተጨማሪ አሳይ",
    "langDash.restoreOriginal": "ወደ መጀመሪያው መልስ",
    "langDash.saveText": "ጽሑፍ አስቀምጥ",
    "langDash.missingTitle": "የጎደሉ ትርጉሞች",
    "langDash.missingSubtitle": "ጎብኚዎች ገና ያልተተረጎመ ይዘት በእንግሊዝኛ ያያሉ።",
    "langDash.allLanguages": "ሁሉም ቋንቋዎች",
    "langDash.missingEn": "እንግሊዝኛ የጎደለው",
    "langDash.missingAm": "አማርኛ የጎደለው",
    "langDash.missingOm": "አፋን ኦሮሞ የጎደለው",
    "langDash.allTranslated": "ሁሉም ተተርጉሟል።",
    "langDash.colType": "ዓይነት",
    "langDash.colItem": "ንጥል",
    "langDash.colMissing": "የጎደለ",
    "langDash.colAction": "ድርጊት",
    "langDash.translate": "ተርጉም",

    // Invitations Templates
    "invTpl.searchPlaceholder": "ቅጾችን ይፈልጉ...",
    "invTpl.uploadTemplate": "ቅጽ ስቀል",
    "invTpl.newTemplate": "አዲስ ቅጽ",
    "invTpl.colTemplate": "ቅጽ",
    "invTpl.colLocales": "ቋንቋዎች",
    "invTpl.colOrders": "ትዕዛዞች",
    "invitations.col.invitation": "ጥሪ",
    "invitations.col.rsvps": "RSVP መልሶች",
    "invitations.col.assignee": "የተመደበ",
    "invitations.applyFilter": "ማጣሪያ ተግብር",
    "invitations.searchOrders": "በደንበኛ ስም፣ ኢሜይል ወይም ስልክ ይፈልጉ...",

    // Language Dashboard Sections
    "langDash.section.common": "የጋራ አዝራሮች እና መለያዎች",
    "langDash.section.nav": "ዋና ምናሌ",
    "langDash.section.home": "መነሻ ገጽ",
    "langDash.section.about": "ስለ እኛ",
    "langDash.section.services": "አገልግሎቶቻችን",
    "langDash.section.celebrations": "የኦርቶዶክስ በዓላት",
    "langDash.section.weddings": "ሰርጎች",
    "langDash.section.portfolio": "ፖርትፎሊዮችን",
    "langDash.section.invitations": "ዲጂታል ጥሪዎች",
    "langDash.section.invite": "የእንግዳ ጥሪ ገጽ እና RSVP",
    "langDash.section.resources": "መርጃዎች",
    "langDash.section.contact": "ያግኙን",
    "langDash.section.forms": "የጥያቄ ቅጾች",
    "langDash.section.errors": "የስህተት መልእክቶች",
    "langDash.section.footer": "ግርጌ (Footer)",
    "langDash.section.consent": "የኩኪ ማስታወቂያ",
    "langDash.section.seo": "የፍለጋ ሞተር ጽሑፎች",
  },
  om: {
    // Brand & Shell
    "brand.subtitle": "Qophii Ortodoksii",
    "shell.searchMenu": "Meenuu barbaadi ykn / tuqi",
    "shell.searchPlaceholder": "Barbaadi...",
    "shell.section.menu": "Meenuu",
    "shell.section.access": "Bulchiinsa",
    "shell.section.content": "Qabiyyee",
    "shell.section.system": "Sirna",
    "shell.viewOnly": "(ilaalcha qofa)",
    "shell.adminConsole": "Gabatee Bulchiinsaa",
    "shell.changePassword": "Jecha Darbii Jijjiiri",
    "shell.signOut": "Bahi",
    "shell.systemOnline": "Sirni Toora Irra Jira",
    "shell.allRightsReserved": "Mirgi hundi seeraan eegamaa dha",
    "shell.viewLiveSite": "Marsariitii Bani",
    "shell.lang.en": "English",
    "shell.lang.am": "አማርኛ",
    "shell.lang.om": "Afaan Oromoo",

    // Roles
    "role.SUPER_ADMIN.title": "Bulchaa Olaanaa",
    "role.SUPER_ADMIN.short": "Bulchaa Olaanaa",
    "role.CONTENT_ADMIN.title": "Bulchaa Qabiyyee",
    "role.CONTENT_ADMIN.short": "Bulchaa Qabiyyee",
    "role.PORTFOLIO_MANAGER.title": "Bulchaa Poortifooliyoo",
    "role.PORTFOLIO_MANAGER.short": "Bulchaa Poortifooliyoo",
    "role.INQUIRY_MANAGER.title": "Bulchaa Gaaffiiwwanii",
    "role.INQUIRY_MANAGER.short": "Bulchaa Gaaffii",

    // Navigation
    "nav.dashboard": "Daashboordii",
    "nav.pages": "Fuulota",
    "nav.services": "Tajaajiloota",
    "nav.portfolio": "Poortifooliyoo",
    "nav.gallery": "Gaalerii",
    "nav.invitations": "Waamicha Dijitaalaa",
    "nav.blog": "Biloogii / Qabeenya",
    "nav.inquiries": "Gaaffiiwwan",
    "nav.testimonials": "Ragaa Maamiltootaa",
    "nav.team": "Garee",
    "nav.languages": "Afaanota",
    "nav.seo": "SEO",
    "nav.import": "Qabiyyee Galchi",
    "nav.users": "Fayyadamtoota & Gahee",
    "nav.roles": "Bulchiinsa Gahee",
    "nav.permissions": "Hayyamawwan",
    "nav.settings": "Qindaa'ina",
    "nav.launchReadiness": "Qophii Jalqabaa",
    "nav.audit": "Galmee Odiitii",

    // Common UI
    "common.all": "Hunda",
    "common.search": "Barbaadi",
    "common.filter": "Calali",
    "common.hideFilter": "Calaltuu Dhoksi",
    "common.resetFilters": "Calaltuu Haqi",
    "common.refresh": "Haaromsi",
    "common.actions": "Gochaawwan",
    "common.status": "Haala",
    "common.published": "Maxxanfame",
    "common.draft": "Wixinee",
    "common.drafts": "Wixineewwan",
    "common.active": "Hojii irra",
    "common.inactive": "Dhaabbataa",
    "common.view": "Ilaali",
    "common.edit": "Gulaali",
    "common.delete": "Haqi",
    "common.save": "Jijjiirama Olkaa'i",
    "common.saving": "Olkaa'aa jira...",
    "common.cancel": "Dhiisi",
    "common.created": "Uumame",
    "common.updated": "Haaromfame",
    "common.locales": "Afaanota",
    "common.category": "Ramaddii",
    "common.title": "Mata Duree",
    "common.slug": "Slug",
    "common.order": "Tartiiba",
    "common.featured": "Filatamaa",
    "common.viewAll": "Hunda Ilaali",
    "common.noResults": "Bu'aan hin argamne",

    // Dashboard
    "dash.superAdminTitle": "Daashboordii Bulchaa Olaanaa",
    "dash.superAdminSubtitle":
      "Ilaalcha kallattii gaaffiiwwanii, hayyama poortifooliyoo, qabiyyee maxxanfamee fi hojii garee.",
    "dash.contentAdminTitle": "Daashboordii Bulchaa Qabiyyee",
    "dash.contentAdminSubtitle":
      "Fuulota afaanota hedduu, tajaajiloota, barruulee, ragaa maamiltootaa fi qophii waamichaa bulchi.",
    "dash.portfolioMgrTitle": "Daashboordii Bulchaa Poortifooliyoo",
    "dash.portfolioMgrSubtitle":
      "Qophiiwwan filataman qindeessi, suuraawwan olkaa'i fi hayyama maamilaa bulchi.",
    "dash.inquiryMgrTitle": "Daashboordii Bulchaa Gaaffiiwwanii",
    "dash.inquiryMgrSubtitle":
      "Gaaffiiwwan marii hordofi, hojjetaa ramadi fi ajaja waamichaa bulchi.",
    "dash.refresh": "Haaromsi",
    "dash.newProject": "Pirojektii Haaraa",
    "dash.newPage": "Fuula Haaraa",
    "dash.uploadMedia": "Miidiyaa Olkaa'i",
    "dash.viewInquiries": "Gaaffiiwwan Ilaali",
    "dash.kpi.newInquiries": "Gaaffiiwwan Haaraa",
    "dash.kpi.unassigned": "hin ramadamne",
    "dash.kpi.publishedPages": "Fuulota Maxxanfaman",
    "dash.kpi.drafts": "wixineewwan",
    "dash.kpi.portfolioProjects": "Pirojektoota Poortifooliyoo",
    "dash.kpi.mediaAwaiting": "miidiyaa hayyama eeggatan",
    "dash.kpi.activeUsers": "Fayyadamtoota Hojii Irra",
    "dash.kpi.acrossRoles": "Gahee bulchiinsaa 4 keessatti",
    "dash.pipeline.title": "Adeemsa gaaffiiwwanii",
    "dash.pipeline.subtitle": "Raabsa kallattii sadarkaa marii",
    "dash.activity.title": "Sochii dhihoo",
    "dash.activity.subtitle": "Galmeewwan odiitii haaraa",
    "dash.activity.empty": "Sochiin galmaa'e ammaaf hin jiru.",

    // Pages
    "pages.title": "Fuulota",
    "pages.subtitle":
      "Qabiyyee fuula uummataa, mata duree fi hiikkaa afaanota hedduu bulchi.",
    "pages.new": "Fuula Haaraa",
    "pages.emptyTitle": "Fuulli tokkollee hin argamne",

    // Services
    "services.title": "Bulchiinsa Tajaajilootaa",
    "services.subtitle":
      "Ramaddii tajaajilaa, qabiyyee, tarkaanfiiwwan karooraa, gaaffii fi deebii fi suuraawwan bulchi.",
    "services.new": "Tajaajila Haaraa",
    "services.kpi.total": "Tajaajiloota Waliigalaa",
    "services.kpi.published": "Maxxanfaman",
    "services.kpi.drafts": "Wixineewwan",
    "services.searchPlaceholder": "Mata duree ykn slug barbaadi...",
    "services.col.service": "Tajaajila",

    // Portfolio
    "portfolio.title": "Bulchiinsa Poortifooliyoo",
    "portfolio.subtitle":
      "Pirojektoota poortifooliyoo bulchii fi osoo hin maxxansin hayyama barreeffamaa maamilaa mirkaneessi.",
    "portfolio.new": "Pirojektii Haaraa",
    "portfolio.kpi.total": "Pirojektoota Waliigalaa",
    "portfolio.kpi.published": "Maxxanfaman",
    "portfolio.kpi.awaitingConsent": "Hayyama Eeggatan",

    // Gallery
    "gallery.title": "Miidiyaa & Gaalerii",
    "gallery.subtitle":
      "Suuraawwan qophii olkaa'i, barreeffama ibsaa afaanota hedduu gulaali fi maxxansaaf hayyami.",
    "gallery.upload": "Miidiyaa Olkaa'i",

    // Invitations
    "invitations.title": "Waamicha Dijitaalaa",
    "invitations.subtitle":
      "Qophiiwwan waamichaa, ramaddii, ajaja maamiltootaa fi waamicha RSVP bulchi.",
    "invitations.publicGallery": "Gaalerii Uummataa",
    "invitations.kpi.templates": "Qophiiwwan",
    "invitations.kpi.categories": "Ramaddiiwwan",
    "invitations.kpi.orders": "Ajajawwan Dizaayinii",
    "invitations.kpi.clientInvitations": "Waamicha Maamiltootaa",
    "invitations.tab.templates": "Qophiiwwan",
    "invitations.tab.categories": "Ramaddiiwwan",
    "invitations.tab.orders": "Ajajawwan",
    "invitations.tab.clientInvitations": "Waamicha Maamiltootaa",

    // Blog
    "blog.title": "Biloogii & Qabeenya",
    "blog.subtitle":
      "Barruulee, qajeelfama karooraa, tarree fi gaaffii fi deebii bulchi.",
    "blog.new": "Barruu Haaraa",
    "blog.emptyTitle": "Qabeenyi ammaaf hin jiru",

    // Inquiries Workbench
    "inq.title": "Gaaffiiwwan & Mariiwwan",
    "inq.subtitle":
      "Gaaffii marii hunda Haaraa irraa hanga Xumurameetti hordofi, hojjetaa ramadi fi gabaasa baasi.",
    "inq.kpi.total": "Gaaffiiwwan Waliigalaa",
    "inq.kpi.new": "Gaaffiiwwan Haaraa",
    "inq.kpi.confirmed": "Qophiiwwan Mirkanoofan",
    "inq.searchPlaceholder":
      "Maqaa, bilbila, imeelii, qophii, bakka barbaadi...",
    "inq.sortBy": "Tartiibessi",
    "inq.sort.newest": "Haaraa dura",
    "inq.sort.oldest": "Moofaa dura",
    "inq.sort.eventDate": "Guyyaa qophii",
    "inq.filter": "Calali",
    "inq.reset": "Calaltuu Haqi",
    "inq.exportCsv": "CSV Baasi",
    "inq.all": "Hunda",
    "inq.unassigned": "Hin ramadamne",
    "inq.emptyTitle": "Gaaffiin calaltuu keessaniin wal simu hin jiru",
    "inq.emptySubtitle":
      "Gaaffiiwwan cidhaa fi quunnamtii ergaman asitti mul'atu.",
    "inq.col.client": "Maamila",
    "inq.col.event": "Qophii",
    "inq.col.date": "Guyyaa",
    "inq.col.guests": "Keessummoota",
    "inq.col.status": "Haala",
    "inq.col.assigned": "Kan Ramadame",
    "inq.col.submitted": "Ergame",
    "inq.col.actions": "Gochaawwan",
    "inq.action.quickManage": "Ilaalcha Ariifataa & Bulchuu",
    "inq.action.fullDetails": "Bal'ina Guutuu & Deebii",
    "inq.action.call": "Bilbili",
    "inq.action.email": "Imeelii",
    "inq.action.delete": "Haqi",
    "inq.modal.title": "Bal'ina Gaaffii Ariifataa",
    "inq.modal.phone": "Bilbila",
    "inq.modal.email": "Imeelii",
    "inq.modal.venue": "Bakka / Galma",
    "inq.modal.budget": "Baajata",
    "inq.modal.status": "Haala",
    "inq.modal.assignedStaff": "Kan Ramadame",
    "inq.modal.internalNotes": "Yaadannoo Keessoo",
    "inq.modal.notesPlaceholder": "Yaadannoo hordoffii keessoo dabali...",
    "inq.modal.save": "Jijjiirama Olkaa'i",
    "inq.modal.saving": "Olkaa'aa jira...",
    "inq.modal.openFull": "Bal'ina Guutuu, Deebii & Seenaa Bani",
    "inq.calendar.title": "Kaaleendarii Qabannaa",
    "inq.calendar.subtitle": "Guyyoota qophii dhufanii fi sagantaa gaaffii",

    // Inquiry Statuses
    "status.NEW": "Haaraa",
    "status.CONTACTED": "Quunnamameera",
    "status.CONSULTATION_SCHEDULED": "Mariin Qabameera",
    "status.PROPOSAL_SENT": "Yaadni Ergameera",
    "status.CONFIRMED": "Mirkanaa'eera",
    "status.COMPLETED": "Xumurameera",
    "status.CANCELLED": "Haqameera",

    // Testimonials
    "testimonials.title": "Ragaa Maamiltootaa",
    "testimonials.subtitle":
      "Ragaawwan hayyama maamilaa mirkaneeffame qaban qofti uummataaf mul'atu.",
    "testimonials.kpi.total": "Ragaawwan Waliigalaa",
    "testimonials.kpi.approved": "Hayyamaman",
    "testimonials.kpi.pending": "Gamaaggama Eeggatan",
    "testimonials.emptyTitle": "Ragaan maamilaa ammaaf hin jiru",

    // Team
    "team.title": "Miseensota Garee",
    "team.subtitle": "Seenaa hoggansaa, gahee fi ibsa afaanota hedduu bulchi.",
    "team.new": "Miseensa Dabali",
    "team.emptyTitle": "Miseensi garee ammaaf hin jiru",

    // Languages
    "languages.title": "Afaanota & Hiikkaawwan",
    "languages.subtitle":
      "Guutummaa hiikkaa Ingiliffaa, Amaariffaa (አማርኛ) fi Afaan Oromoo qabiyyee hunda irratti hordofi.",

    // SEO
    "seo.title": "SEO & Metadata",
    "seo.subtitle":
      "Mata duree fuulaa, ibsa meetaa fi mul'ina barbaachaa afaanota hunda irratti bulchi.",

    // Import
    "import.title": "Qabiyyee Galchi",
    "import.subtitle":
      "Fuulota, tajaajilootaa fi hiikkaawwan baay'inaan galchi.",

    // Users, Roles, Permissions
    "users.title": "Bulchiinsa Fayyadamtootaa & Gahee",
    "users.subtitle":
      "Herrega bulchaa, gahee hojjettootaa, yeroo turtii fi seenaa sirnaa bulchi.",
    "roles.title": "Bulchiinsa Gahee",
    "roles.subtitle": "Dandeettii gahee fi hayyama garee bulchiinsaa qoradhu.",
    "permissions.title": "Gabatee Hayyamawwanii",
    "permissions.subtitle":
      "Hayyama dubbisuu, uumuu, haaromsuu fi haquu gahee tokkoon tokkoon sirreessi.",

    // Settings, Launch, Audit
    "settings.title": "Qindaa'ina Sirnaa",
    "settings.subtitle":
      "Filannoo marsariitii, beeksisawwanii fi imaammata nageenyaa qindeessi.",
    "launch.title": "Sakatta'insa Qophii Jalqabaa",
    "launch.subtitle":
      "Guutummaa qabiyyee, hayyamawwanii fi qindaa'ina oomishaa mirkaneessi.",
    "audit.title": "Galmee Odiitii",
    "audit.subtitle":
      "Galmee gochaawwan bulchiinsaa, seenuu fi jijjiirama qabiyyee.",

    // Table & Actions
    "table.searchPlaceholder": "Mata duree ykn slug barbaadi...",
    "table.allStatuses": "Haalawwan Hunda",
    "table.approved": "Hayyamame",
    "table.pending": "Eeggataa Jira",
    "table.scheduled": "Saganteeffame",
    "table.archived": "Kuufame",

    // Users Manager
    "users.searchPlaceholder": "Hojjetaa maqaa ykn imeeliin barbaadi...",
    "users.inviteUser": "Fayyadamaa Afeeri",
    "users.col.fullName": "Maqaa Guutuu",
    "users.col.email": "Teessoo Imeelii",
    "users.col.role": "Gahee",
    "users.col.lastLogin": "Seensa Dhumaa",
    "users.you": "Isin",

    // Forbidden
    "forbidden.code": "403 — Hayyamni Dhoorkameera",
    "forbidden.title": "Kuta kana seenuuf hayyama hin qabdan.",
    "forbidden.subtitle":
      "Gaheen keessan hayyama barbaada yoo ta'e Bulchaa Olaanaa quunnamaa.",
    "forbidden.back": "Gara Daashboordiitti Deebi'i",

    // Languages Dashboard
    "langDash.textsTitle": "Barreeffamoota Marsariitii",
    "langDash.textsSubtitle":
      "Meenuu, qabduu, mata duree ykn hima marsariitii irra jiru kam iyyuu barbaadii afaanota sadaniinuu jijjiiri.",
    "langDash.searchPlaceholder":
      "Kutaa barreeffama marsariitii irratti argitan barreessaa",
    "langDash.allSections": "Kutaalee hunda",
    "langDash.onlyEdited": "Barreeffamoota jijjiirtan qofa",
    "langDash.textsFound": "barreeffamoonni argamaniiru",
    "langDash.changed": "Jijjiirameera",
    "langDash.showMore": "Dabalata Agarsiisi",
    "langDash.restoreOriginal": "Isa Duraatti Deebisi",
    "langDash.saveText": "Barreeffama Olkaa'i",
    "langDash.missingTitle": "Hiikkaawwan Hir'atan",
    "langDash.missingSubtitle":
      "Daawwattoonni qabiyyee ammaaf hin hiikamne Ingiliffaan argu.",
    "langDash.allLanguages": "Afaanota hunda",
    "langDash.missingEn": "Ingiliffi Hir'ate",
    "langDash.missingAm": "Amaariffi Hir'ate",
    "langDash.missingOm": "Afaan Oromoo Hir'ate",
    "langDash.allTranslated": "Hundi hiikameera.",
    "langDash.colType": "Gosa",
    "langDash.colItem": "Waan",
    "langDash.colMissing": "Kan Hir'ate",
    "langDash.colAction": "Gocha",
    "langDash.translate": "Hiiki",

    // Invitations Templates
    "invTpl.searchPlaceholder": "Qophiiwwan barbaadi...",
    "invTpl.uploadTemplate": "Qophii Olkaa'i",
    "invTpl.newTemplate": "Qophii Haaraa",
    "invTpl.colTemplate": "Qophii",
    "invTpl.colLocales": "Afaanota",
    "invTpl.colOrders": "Ajajawwan",
    "invitations.col.invitation": "Waamicha",
    "invitations.col.rsvps": "Deebii RSVP",
    "invitations.col.assignee": "Kan Ramadame",
    "invitations.applyFilter": "Calaltuu Hojiirra Oolchi",
    "invitations.searchOrders":
      "Maqaa maamilaa, imeelii ykn bilbila barbaadi...",

    // Language Dashboard Sections
    "langDash.section.common": "Qabduuwwanii fi mallattoo waliinii",
    "langDash.section.nav": "Meenuu ijoo",
    "langDash.section.home": "Fuula jalqabaa",
    "langDash.section.about": "Waa'ee Keenya",
    "langDash.section.services": "Tajaajiloota Keenya",
    "langDash.section.celebrations": "Ayyaanota Ortodoksii",
    "langDash.section.weddings": "Cidhawwan",
    "langDash.section.portfolio": "Poortifooliyoo Keenya",
    "langDash.section.invitations": "Waamicha Dijitaalaa",
    "langDash.section.invite": "Fuula waamicha keessummootaa fi RSVP",
    "langDash.section.resources": "Qabeenya",
    "langDash.section.contact": "Nu Quunnamaa",
    "langDash.section.forms": "Unkaalee gaaffii",
    "langDash.section.errors": "Ergaawwan dogoggoraa",
    "langDash.section.footer": "Jala fuulaa (Footer)",
    "langDash.section.consent": "Beeksisa kuukii",
    "langDash.section.seo": "Barreeffamoota barbaachaa",
  },
};

export function translateAdmin(
  locale: AdminLocale,
  key: string,
  fallback?: string
): string {
  return (
    ADMIN_TRANSLATIONS[locale]?.[key] ??
    ADMIN_TRANSLATIONS.en[key] ??
    fallback ??
    key
  );
}

export function pickLocalizedField<T extends { locale: string }>(
  translations: T[],
  locale: AdminLocale,
  pick: (item: T) => string | null | undefined,
  fallback = ""
): string {
  const exact = translations.find((t) => t.locale === locale);
  const exactVal = exact ? pick(exact)?.trim() : "";
  if (exactVal) return exactVal;
  const en = translations.find((t) => t.locale === "en");
  const enVal = en ? pick(en)?.trim() : "";
  return enVal || fallback;
}
