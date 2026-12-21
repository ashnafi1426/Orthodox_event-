import fs from "node:fs";
import bcrypt from "bcryptjs";
import {
  PrismaClient,
  AdminRole,
  LocaleCode,
} from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  ROLE_DEFINITIONS,
  ROLE_MATRIX,
  toPermissionAction,
} from "../src/modules/auth/permissions";

function loadEnvFiles() {
  if (fs.existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  }
  if (fs.existsSync(".env")) {
    process.loadEnvFile(".env");
  }
}

const SERVICE_CATEGORIES: Array<{
  slug: string;
  order: number;
  translations: Record<LocaleCode, { title: string; description: string }>;
}> = [
  {
    slug: "orthodox-weddings",
    order: 1,
    translations: {
      en: {
        title: "Orthodox Weddings",
        description:
          "Full-service planning for Teklil ceremonies, Melsi gatherings, and wedding receptions.",
      },
      am: {
        title: "የኦርቶዶክስ ሠርጎች",
        description: "ለተክሊል ሥርዓት፣ ለመልስ እና ለሠርግ ግብዣ የተሟላ የዝግጅት አገልግሎት።",
      },
      om: {
        title: "Cidha Ortodoksii",
        description:
          "Qophii guutuu sirna Tekliil, Melsii fi affeerraa cidhaatiif.",
      },
    },
  },
  {
    slug: "baptism-christening",
    order: 2,
    translations: {
      en: {
        title: "Baptism & Christening Celebrations",
        description:
          "Thoughtful coordination for 40-day and 80-day christenings and family hospitality.",
      },
      am: {
        title: "ጥምቀት እና የልጅ ክርስትና በዓላት",
        description: "ለ40 እና ለ80 ቀን የክርስትና በዓላት እና የቤተሰብ እንግዳ ተቀባይነት አስተባባሪነት።",
      },
      om: {
        title: "Cuuphaa fi Ayyaana Kiristinnaa",
        description:
          "Qindeessaa ayyaana kiristinnaa guyyaa 40 fi 80 fi keessummeessa maatii.",
      },
    },
  },
  {
    slug: "religious-family-celebrations",
    order: 3,
    translations: {
      en: {
        title: "Religious & Family Celebrations",
        description:
          "Dignified planning for Mahiber, Senbete, milestone anniversaries, and memorial Tezkar gatherings.",
      },
      am: {
        title: "ሃይማኖታዊ እና የቤተሰብ በዓላት",
        description: "ለማኅበር፣ ሰንበቴ፣ የቤተሰብ በዓላት እና የመታሰቢያ ተዝካር ዝግጅቶች።",
      },
      om: {
        title: "Ayyaanota Amantii fi Maatii",
        description:
          "Qophii kabajamaa Mahiber, Senbete, ayyaanota maatii fi Tezkaaraatiif.",
      },
    },
  },
  {
    slug: "church-community-events",
    order: 4,
    translations: {
      en: {
        title: "Church & Community Events",
        description:
          "Structured logistics and protocol support for parish feasts, fellowships, and community gatherings.",
      },
      am: {
        title: "የቤተክርስቲያን እና የማኅበረሰብ ዝግጅቶች",
        description:
          "ለአጥቢያ በዓላት እና ለማኅበረሰብ ስብሰባዎች የተደራጀ የሎጂስቲክስ እና የፕሮቶኮል ድጋፍ።",
      },
      om: {
        title: "Qophiiwwan Mana Kiristaanaa fi Hawaasaa",
        description:
          "Deeggarsa qindoominaa ayyaanota mana kiristaanaa fi walga'ii hawaasaatiif.",
      },
    },
  },
  {
    slug: "diaspora-destination-coordination",
    order: 5,
    translations: {
      en: {
        title: "Diaspora & Destination Coordination",
        description:
          "Seamless cross-border planning for Ethiopian Orthodox families celebrating in Ethiopia or abroad.",
      },
      am: {
        title: "የዲያስፖራ እና የመድረሻ ዝግጅት አስተባባሪነት",
        description: "በኢትዮጵያ ወይም በውጭ ለሚያከብሩ ቤተሰቦች የተቀናጀ የርቀት እቅድ እና አስተባባሪነት።",
      },
      om: {
        title: "Qindeessaa Qophii Diyaaspooraa",
        description:
          "Maatiiwwan Itoophiyaa keessaa fi biyya alaatti kabajaniif qophii qindaa'aa.",
      },
    },
  },
];

const INVITATION_CATEGORIES: Array<{
  slug: string;
  order: number;
  translations: Record<LocaleCode, { title: string; description: string }>;
}> = [
  {
    slug: "orthodox-wedding-teklil",
    order: 1,
    translations: {
      en: {
        title: "Orthodox Wedding (Teklil)",
        description: "Sacred church ceremony and reception invitation suites.",
      },
      am: {
        title: "የኦርቶዶክስ ሠርግ (ተክሊል)",
        description: "ለተክሊል ሥርዓት እና ለግብዣ የተዘጋጁ የጥሪ ካርዶች።",
      },
      om: {
        title: "Cidha Ortodoksii (Tekliil)",
        description: "Waamicha sirna Tekliil fi affeerraa cidhaa.",
      },
    },
  },
  {
    slug: "melsi-post-wedding",
    order: 2,
    translations: {
      en: {
        title: "Melsi & Post-Wedding",
        description:
          "Warm family hospitality invitations for Melsi celebrations.",
      },
      am: {
        title: "መልስ እና ከሠርግ በኋላ",
        description: "ለመልስ እና ለቤተሰብ ግብዣ የተዘጋጁ የጥሪ ካርዶች።",
      },
      om: {
        title: "Melsii fi Qophii Cidhaa Boodaa",
        description: "Waamicha affeerraa maatii Melsii.",
      },
    },
  },
  {
    slug: "baptism-christening",
    order: 3,
    translations: {
      en: {
        title: "Baptism & Christening",
        description: "Refined invitations for 40-day and 80-day christenings.",
      },
      am: {
        title: "ጥምቀት እና ክርስትና",
        description: "ለ40 እና ለ80 ቀን የክርስትና በዓላት የጥሪ ካርዶች።",
      },
      om: {
        title: "Cuuphaa fi Kiristinnaa",
        description: "Waamicha ayyaana cuuphaa fi kiristinnaa.",
      },
    },
  },
  {
    slug: "mahiber-tsige",
    order: 4,
    translations: {
      en: {
        title: "Mahiber & Spiritual Gatherings",
        description: "Respectful invitations for monthly and annual Mahiber.",
      },
      am: {
        title: "ማኅበር እና መንፈሳዊ ስብሰባዎች",
        description: "ለወርሃዊ እና ዓመታዊ የማኅበር ስብሰባዎች የጥሪ ካርዶች።",
      },
      om: {
        title: "Mahiber fi Walga'ii Hafuuraa",
        description: "Waamicha walga'ii Mahiber ji'aa fi waggaa.",
      },
    },
  },
  {
    slug: "memorial-tezkar",
    order: 5,
    translations: {
      en: {
        title: "Memorial & Tezkar",
        description: "Dignified notices and prayer gathering invitations.",
      },
      am: {
        title: "መታሰቢያ እና ተዝካር",
        description: "ለመታሰቢያ እና ለተዝካር ጸሎት ስብሰባዎች የጥሪ ካርዶች።",
      },
      om: {
        title: "Yaadannoo fi Tezkaar",
        description: "Beeksisa kabajamaa fi waamicha kadhannaa yaadannoo.",
      },
    },
  },
  {
    slug: "engagement-shimglena",
    order: 6,
    translations: {
      en: {
        title: "Engagement & Shimglena",
        description:
          "Traditional family blessing and engagement announcements.",
      },
      am: {
        title: "እጮኝነት እና ሽምግልና",
        description: "ለቤተሰብ ምርቃት እና ለሽምግልና ሥርዓት የጥሪ ካርዶች።",
      },
      om: {
        title: "Kaadhimummaa fi Shimgilnaa",
        description: "Waamicha eebba maatii fi kaadhimummaa.",
      },
    },
  },
  {
    slug: "family-anniversary",
    order: 7,
    translations: {
      en: {
        title: "Family & Anniversary Milestones",
        description: "Celebrating silver, golden, and family milestones.",
      },
      am: {
        title: "የቤተሰብ እና የምስረታ በዓላት",
        description: "ለቤተሰብ እና ለጋብቻ ዓመታዊ በዓላት የጥሪ ካርዶች።",
      },
      om: {
        title: "Ayyaana Maatii fi Waggaa",
        description: "Waamicha kabaja ayyaana maatii fi waggaa.",
      },
    },
  },
  {
    slug: "church-fundraiser-feast",
    order: 8,
    translations: {
      en: {
        title: "Church Feast & Community Gathering",
        description:
          "Invitations for parish celebrations and community events.",
      },
      am: {
        title: "የቤተክርስቲያን በዓል እና የማኅበረሰብ ስብሰባ",
        description: "ለአጥቢያ በዓላት እና ለማኅበረሰብ ዝግጅቶች የጥሪ ካርዶች።",
      },
      om: {
        title: "Ayyaana Mana Kiristaanaa fi Hawaasaa",
        description: "Waamicha ayyaana mana kiristaanaa fi hawaasaa.",
      },
    },
  },
];

const DEFAULT_SITE_SETTINGS: Array<{ key: string; value: object }> = [
  {
    key: "contact",
    value: {
      address: "[PLACEHOLDER – replace with studio address]",
      phone: "[PLACEHOLDER – replace with phone number]",
      email: "[PLACEHOLDER – replace with contact email]",
      whatsapp: "",
    },
  },
  {
    key: "social",
    value: {
      instagram: "[PLACEHOLDER – replace Instagram URL]",
      facebook: "[PLACEHOLDER – replace Facebook URL]",
      tiktok: "[PLACEHOLDER – replace TikTok URL]",
    },
  },
  {
    key: "seo",
    value: {
      defaultTitle: "SEPHÉLIA Orthodox Events",
      defaultDescription:
        "Premium Ethiopian Orthodox event planning for weddings, christenings, and family celebrations in Ethiopia and worldwide.",
    },
  },
  {
    key: "analytics",
    value: {
      ga4Id: "",
    },
  },
];

/**
 * Idempotently seeds the database with initial SUPER_ADMIN, 5 service categories,
 * 8 invitation categories, and default SiteSetting placeholders.
 */
export async function seedDatabase(prisma: PrismaClient) {
  const adminEmail =
    process.env.SEED_ADMIN_EMAIL?.trim() || "admin@sephelia-dev.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (!adminPassword || adminPassword.length < 12) {
    throw new Error(
      "SEED_ADMIN_PASSWORD must be set (min 12 characters) before running seed."
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  // Seed RBAC Roles, Permissions, and RolePermissions idempotently
  const roleIdByKey = new Map<AdminRole, string>();
  for (const def of ROLE_DEFINITIONS) {
    const roleRow = await prisma.role.upsert({
      where: { key: def.key },
      update: { name: def.name, description: def.description },
      create: { key: def.key, name: def.name, description: def.description },
    });
    roleIdByKey.set(def.key, roleRow.id);
  }

  for (const [roleKey, moduleMap] of Object.entries(ROLE_MATRIX)) {
    const roleId = roleIdByKey.get(roleKey as AdminRole);
    if (!roleId) continue;

    for (const [mod, actions] of Object.entries(moduleMap)) {
      if (!actions) continue;
      for (const act of actions) {
        const permAction = toPermissionAction(act);
        const perm = await prisma.permission.upsert({
          where: {
            module_action: { module: mod, action: permAction },
          },
          update: {},
          create: {
            module: mod,
            action: permAction,
            description: `${mod}:${permAction}`,
          },
        });
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: { roleId, permissionId: perm.id },
          },
          update: {},
          create: { roleId, permissionId: perm.id },
        });
      }
    }
  }

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      role: AdminRole.SUPER_ADMIN,
      roleId: roleIdByKey.get(AdminRole.SUPER_ADMIN) ?? null,
      isActive: true,
    },
    create: {
      email: adminEmail,
      name: "SEPHÉLIA Super Admin",
      passwordHash,
      role: AdminRole.SUPER_ADMIN,
      roleId: roleIdByKey.get(AdminRole.SUPER_ADMIN) ?? null,
      isActive: true,
      mustChangePassword: true,
    },
  });

  const roleSeedUsers: Array<{
    email: string;
    name: string;
    role: AdminRole;
  }> = [
    {
      email: "content@sephelia-dev.local",
      name: "SEPHÉLIA Content Admin",
      role: AdminRole.CONTENT_ADMIN,
    },
    {
      email: "portfolio@sephelia-dev.local",
      name: "SEPHÉLIA Portfolio Manager",
      role: AdminRole.PORTFOLIO_MANAGER,
    },
    {
      email: "inquiries@sephelia-dev.local",
      name: "SEPHÉLIA Inquiry Manager",
      role: AdminRole.INQUIRY_MANAGER,
    },
  ];

  for (const roleUser of roleSeedUsers) {
    await prisma.adminUser.upsert({
      where: { email: roleUser.email },
      update: {
        role: roleUser.role,
        roleId: roleIdByKey.get(roleUser.role) ?? null,
        isActive: true,
      },
      create: {
        email: roleUser.email,
        name: roleUser.name,
        passwordHash,
        role: roleUser.role,
        roleId: roleIdByKey.get(roleUser.role) ?? null,
        isActive: true,
        mustChangePassword: true,
      },
    });
  }

  // Backfill roleId for any pre-existing AdminUser records without losing data
  for (const [roleKey, roleId] of roleIdByKey.entries()) {
    await prisma.adminUser.updateMany({
      where: { role: roleKey, roleId: null },
      data: { roleId },
    });
  }

  for (const cat of SERVICE_CATEGORIES) {
    const category = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: { order: cat.order },
      create: { slug: cat.slug, order: cat.order },
    });

    for (const locale of ["en", "am", "om"] as const) {
      const t = cat.translations[locale];
      await prisma.serviceCategoryTranslation.upsert({
        where: {
          categoryId_locale: {
            categoryId: category.id,
            locale,
          },
        },
        update: { title: t.title, description: t.description },
        create: {
          categoryId: category.id,
          locale,
          title: t.title,
          description: t.description,
        },
      });
    }
  }

  for (const cat of INVITATION_CATEGORIES) {
    const category = await prisma.invitationCategory.upsert({
      where: { slug: cat.slug },
      update: { order: cat.order },
      create: { slug: cat.slug, order: cat.order },
    });

    for (const locale of ["en", "am", "om"] as const) {
      const t = cat.translations[locale];
      await prisma.invitationCategoryTranslation.upsert({
        where: {
          categoryId_locale: {
            categoryId: category.id,
            locale,
          },
        },
        update: { title: t.title, description: t.description },
        create: {
          categoryId: category.id,
          locale,
          title: t.title,
          description: t.description,
        },
      });
    }
  }

  // Seed starter Digital Invitation templates across categories
  const starterTemplates: Array<{
    categorySlug: string;
    slug: string;
    order: number;
    styleTags: string[];
    layoutConfig: {
      version: 1;
      theme: "ivory-wine" | "espresso-gold" | "wine-ivory";
      layoutVariant: "editorial-framed" | "split-portrait" | "ceremonial-arch";
      slots: {
        showNames: boolean;
        showDateTime: boolean;
        showChurch: boolean;
        showVenue: boolean;
        showMapLink: boolean;
        showPhotos: boolean;
        maxPhotos: number;
        showMessage: boolean;
        showRsvpSection: boolean;
      };
    };
    translations: Record<
      "en" | "am" | "om",
      { title: string; description: string }
    >;
  }> = [
    {
      categorySlug: "orthodox-wedding-teklil",
      slug: "teklil-royal-ivory",
      order: 1,
      styleTags: ["Classic", "Editorial", "Church & Reception"],
      layoutConfig: {
        version: 1,
        theme: "ivory-wine",
        layoutVariant: "ceremonial-arch",
        slots: {
          showNames: true,
          showDateTime: true,
          showChurch: true,
          showVenue: true,
          showMapLink: true,
          showPhotos: true,
          maxPhotos: 1,
          showMessage: true,
          showRsvpSection: true,
        },
      },
      translations: {
        en: {
          title: "Teklil Royal Ivory Suite",
          description:
            "Warm ivory and royal wine editorial layout crafted for Orthodox Teklil ceremonies and receptions.",
        },
        am: {
          title: "የተክሊል ክብር ዝግጅት",
          description: "ለኦርቶዶክስ ተክሊል ሥርዓት እና ግብዣ የተዘጋጀ ውብ የጥሪ ካርድ።",
        },
        om: {
          title: "Waamicha Tekliil Kabajaa",
          description:
            "Waamicha sirna Tekliil fi affeerraa cidha Ortodoksiif qophaa'e.",
        },
      },
    },
    {
      categorySlug: "orthodox-wedding-teklil",
      slug: "espresso-gold-keepsake",
      order: 2,
      styleTags: ["Evening", "Antique Gold", "Portrait"],
      layoutConfig: {
        version: 1,
        theme: "espresso-gold",
        layoutVariant: "split-portrait",
        slots: {
          showNames: true,
          showDateTime: true,
          showChurch: true,
          showVenue: true,
          showMapLink: true,
          showPhotos: true,
          maxPhotos: 2,
          showMessage: true,
          showRsvpSection: true,
        },
      },
      translations: {
        en: {
          title: "Espresso & Gold Keepsake",
          description:
            "Dark espresso backdrop with fine antique gold accents and couple portrait framing.",
        },
        am: {
          title: "የወርቅ ማኅደር ጥሪ",
          description: "ከፎቶ ጋር የተዋበ የምሽት እና የሠርግ ጥሪ ካርድ።",
        },
        om: {
          title: "Yaadannoo Warqee fi Buna",
          description: "Waamicha suuraa waliin bifa bareedaan qophaa'e.",
        },
      },
    },
    {
      categorySlug: "baptism-christening",
      slug: "grace-christening-suite",
      order: 3,
      styleTags: ["Family", "Minimal", "40/80-Day"],
      layoutConfig: {
        version: 1,
        theme: "wine-ivory",
        layoutVariant: "editorial-framed",
        slots: {
          showNames: true,
          showDateTime: true,
          showChurch: true,
          showVenue: true,
          showMapLink: true,
          showPhotos: true,
          maxPhotos: 1,
          showMessage: true,
          showRsvpSection: true,
        },
      },
      translations: {
        en: {
          title: "Grace Christening Suite",
          description:
            "Refined family invitation for 40-day and 80-day Ethiopian Orthodox baptisms.",
        },
        am: {
          title: "የክርስትና በዓል ጥሪ",
          description: "ለ40 እና ለ80 ቀን የክርስትና በዓል የተዘጋጀ የቤተሰብ ጥሪ ካርድ።",
        },
        om: {
          title: "Waamicha Kiristinnaa",
          description: "Waamicha maatii ayyaana cuuphaa guyyaa 40 fi 80.",
        },
      },
    },
    {
      categorySlug: "engagement-shimglena",
      slug: "shimglena-heritage-card",
      order: 4,
      styleTags: ["Traditional", "Warm Ivory", "Family Blessing"],
      layoutConfig: {
        version: 1,
        theme: "ivory-wine",
        layoutVariant: "editorial-framed",
        slots: {
          showNames: true,
          showDateTime: true,
          showChurch: false,
          showVenue: true,
          showMapLink: true,
          showPhotos: true,
          maxPhotos: 1,
          showMessage: true,
          showRsvpSection: true,
        },
      },
      translations: {
        en: {
          title: "Shimglena Heritage Card",
          description:
            "Dignified invitation for family engagement blessings and Shimglena gatherings.",
        },
        am: {
          title: "የሽምግልና እና እጮኝነት ጥሪ",
          description: "ለሽምግልና እና ለቤተሰብ ምርቃት ሥርዓት የተዘጋጀ ጥሪ።",
        },
        om: {
          title: "Waamicha Shimgilnaa fi Eebbaa",
          description: "Waamicha sirna eebba maatii fi kaadhimummaa.",
        },
      },
    },
  ];

  for (const tpl of starterTemplates) {
    const cat = await prisma.invitationCategory.findUnique({
      where: { slug: tpl.categorySlug },
    });
    if (!cat) continue;

    const template = await prisma.invitationTemplate.upsert({
      where: { slug: tpl.slug },
      update: {
        categoryId: cat.id,
        order: tpl.order,
        styleTags: tpl.styleTags,
        layoutConfig: tpl.layoutConfig,
        supportedLocales: ["en", "am", "om"],
      },
      create: {
        categoryId: cat.id,
        slug: tpl.slug,
        order: tpl.order,
        styleTags: tpl.styleTags,
        layoutConfig: tpl.layoutConfig,
        supportedLocales: ["en", "am", "om"],
        isActive: true,
      },
    });

    for (const loc of ["en", "am", "om"] as const) {
      const tr = tpl.translations[loc];
      await prisma.invitationTemplateTranslation.upsert({
        where: {
          templateId_locale: {
            templateId: template.id,
            locale: loc,
          },
        },
        update: { title: tr.title, description: tr.description },
        create: {
          templateId: template.id,
          locale: loc,
          title: tr.title,
          description: tr.description,
        },
      });
    }
  }

  // Seed one demo published client invitation for E2E & preview
  const demoTpl = await prisma.invitationTemplate.findUnique({
    where: { slug: "teklil-royal-ivory" },
  });
  if (demoTpl) {
    await prisma.invitation.upsert({
      where: { slug: "demo-teklil-2027-7f3a9c12e4b8" },
      update: {},
      create: {
        templateId: demoTpl.id,
        slug: "demo-teklil-2027-7f3a9c12e4b8",
        locale: "en",
        status: "PUBLISHED",
        publishedAt: new Date(),
        rsvpEnabled: true,
        rsvpDeadline: new Date("2028-03-01T23:59:59Z"),
        data: {
          names: "Dawit & Sara [Sample]",
          date: "2027-03-27",
          ethiopianDateNote: "Megabit 18, 2019 E.C.",
          time: "09:00",
          church: "Holy Trinity Cathedral [Sample]",
          venue: "Addis Ababa Reception Hall [Sample]",
          mapUrl: "https://maps.google.com/?q=9.0320,38.7469",
          message:
            "[PLACEHOLDER – sample invitation] With gratitude to God, we joyfully invite you to join us.",
          photos: [],
          enabledLocales: ["en", "am", "om"],
        },
      },
    });
  }

  for (const setting of DEFAULT_SITE_SETTINGS) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: { key: setting.key, value: setting.value },
    });
  }

  // Seed default Service detail records for the 5 categories
  const serviceDetails: Array<{
    categorySlug: string;
    slug: string;
    order: number;
    title: string;
    summary: string;
    inclusions: string[];
  }> = [
    {
      categorySlug: "orthodox-weddings",
      slug: "full-orthodox-wedding-planning",
      order: 1,
      title: "Full Orthodox Wedding Planning (Teklil & Melsi)",
      summary:
        "End-to-end coordination of church liturgy timing, bridal procession, Melsi hospitality, and reception design.",
      inclusions: [
        "Church ceremony & priest coordination",
        "Teklil & Melsi timeline management",
        "Vendor curation & contract oversight",
        "Guest hospitality & seating direction",
      ],
    },
    {
      categorySlug: "baptism-christening",
      slug: "baptism-christening-coordination",
      order: 2,
      title: "Baptism & Christening Celebration Coordination",
      summary:
        "Thoughtful planning for 40-day and 80-day christenings honoring Orthodox traditions and family warmth.",
      inclusions: [
        "Parish scheduling & godparent briefing",
        "Post-liturgy family reception setup",
        "Traditional catering & table styling",
      ],
    },
    {
      categorySlug: "religious-family-celebrations",
      slug: "religious-family-celebrations-planning",
      order: 3,
      title: "Religious & Family Celebration Planning",
      summary:
        "Respectful, calm execution for Mahiber, Senbete, milestone anniversaries, and memorial Tezkar gatherings.",
      inclusions: [
        "Liturgical & hospitality protocol",
        "Venue & catering coordination",
        "On-site family support",
      ],
    },
    {
      categorySlug: "church-community-events",
      slug: "church-community-event-management",
      order: 4,
      title: "Church & Community Event Management",
      summary:
        "Structured logistics for parish feasts, fellowships, and community gatherings.",
      inclusions: [
        "Guest flow & volunteer coordination",
        "Audio, seating & hospitality logistics",
        "Schedule & protocol management",
      ],
    },
    {
      categorySlug: "diaspora-destination-coordination",
      slug: "diaspora-destination-event-coordination",
      order: 5,
      title: "Diaspora & Destination Coordination",
      summary:
        "Remote-friendly planning for families abroad hosting celebrations in Ethiopia or internationally.",
      inclusions: [
        "Virtual planning milestones across time zones",
        "Trusted local vendor management",
        "Travel & guest arrival coordination",
      ],
    },
  ];

  for (const svc of serviceDetails) {
    const cat = await prisma.serviceCategory.findUnique({
      where: { slug: svc.categorySlug },
    });
    if (!cat) continue;

    const service = await prisma.service.upsert({
      where: { slug: svc.slug },
      update: { categoryId: cat.id, order: svc.order, isFeatured: true },
      create: {
        categoryId: cat.id,
        slug: svc.slug,
        order: svc.order,
        isFeatured: true,
        status: "PUBLISHED",
      },
    });

    await prisma.serviceTranslation.upsert({
      where: { serviceId_locale: { serviceId: service.id, locale: "en" } },
      update: {},
      create: {
        serviceId: service.id,
        locale: "en",
        title: svc.title,
        summary: svc.summary,
        description: `<p>${svc.summary}</p>`,
        inclusions: svc.inclusions,
        processSteps: [
          {
            title: "Initial Consultation",
            description:
              "Align on celebration dates, parish traditions, and scope.",
          },
          {
            title: "Design & Vendor Alignment",
            description: "Confirm venues, vendors, and family schedule.",
          },
          {
            title: "Celebration Execution",
            description: "Calm on-site coordination from liturgy to reception.",
          },
        ],
        faqs: [
          {
            question: "How early should we reach out?",
            answer:
              "We recommend inquiring as soon as your preferred celebration dates are under consideration.",
          },
        ],
        inquiryLabel: "Request a Consultation",
      },
    });
  }

  // Seed default Pages
  const defaultPages = [
    { key: "home", slug: "home", title: "Home" },
    { key: "about", slug: "about", title: "About Us" },
    { key: "weddings", slug: "weddings", title: "Weddings" },
    {
      key: "orthodox-celebrations",
      slug: "orthodox-celebrations",
      title: "Orthodox Celebrations",
    },
    { key: "resources", slug: "resources", title: "Resources" },
    { key: "contact", slug: "contact", title: "Contact Us" },
    { key: "privacy", slug: "privacy", title: "Privacy Policy" },
    { key: "terms", slug: "terms", title: "Terms of Service" },
  ];

  for (const p of defaultPages) {
    const page = await prisma.page.upsert({
      where: { key: p.key },
      update: {},
      create: { key: p.key, slug: p.slug, status: "PUBLISHED" },
    });
    await prisma.pageTranslation.upsert({
      where: { pageId_locale: { pageId: page.id, locale: "en" } },
      update: {},
      create: {
        pageId: page.id,
        locale: "en",
        title: p.title,
        body: { html: `<p>[PLACEHOLDER – replace ${p.title} content]</p>` },
      },
    });
  }

  // Seed default Blog Categories
  const blogCategories = [
    { slug: "planning-guides", order: 1, title: "Planning Guides" },
    { slug: "orthodox-traditions", order: 2, title: "Orthodox Traditions" },
  ];

  for (const bc of blogCategories) {
    const cat = await prisma.blogCategory.upsert({
      where: { slug: bc.slug },
      update: { order: bc.order },
      create: { slug: bc.slug, order: bc.order },
    });
    await prisma.blogCategoryTranslation.upsert({
      where: { categoryId_locale: { categoryId: cat.id, locale: "en" } },
      update: {},
      create: { categoryId: cat.id, locale: "en", title: bc.title },
    });
  }

  // Seed the 8 Resources items (draft/placeholder bodies)
  const planningCat = await prisma.blogCategory.findUnique({
    where: { slug: "planning-guides" },
  });
  const traditionsCat = await prisma.blogCategory.findUnique({
    where: { slug: "orthodox-traditions" },
  });

  if (planningCat && traditionsCat) {
    const resources: Array<{
      slug: string;
      kind: "ARTICLE" | "GUIDE" | "CHECKLIST" | "FAQ";
      categoryId: string;
      title: string;
      excerpt: string;
      bodyHtml: string;
    }> = [
      {
        slug: "orthodox-wedding-planning-guide",
        kind: "GUIDE",
        categoryId: planningCat.id,
        title: "Orthodox Wedding Planning Guide",
        excerpt:
          "[PLACEHOLDER – replace with Orthodox wedding planning guide summary]",
        bodyHtml:
          "<h2>Overview</h2><p>[PLACEHOLDER – replace with step-by-step Orthodox wedding planning guidance.]</p><h2>Church Coordination</h2><p>[PLACEHOLDER – replace with clergy and parish scheduling notes.]</p>",
      },
      {
        slug: "wedding-preparation-checklist",
        kind: "CHECKLIST",
        categoryId: planningCat.id,
        title: "Wedding Preparation Checklist",
        excerpt:
          "[PLACEHOLDER – replace with printable wedding preparation checklist summary]",
        bodyHtml:
          "<h2>12–6 Months Before</h2><ul><li>[PLACEHOLDER – Parish date & clergy consultation]</li><li>[PLACEHOLDER – Reception venue & catering]</li></ul><h2>3–1 Months Before</h2><ul><li>[PLACEHOLDER – Guest list & digital invitations]</li><li>[PLACEHOLDER – Rehearsal & ceremony programme]</li></ul>",
      },
      {
        slug: "ethiopian-orthodox-wedding-traditions",
        kind: "ARTICLE",
        categoryId: traditionsCat.id,
        title: "Ethiopian Orthodox Wedding Traditions",
        excerpt:
          "[PLACEHOLDER – Client and clergy review required: introduction to Ethiopian Orthodox wedding traditions]",
        bodyHtml:
          "<h2>Sacred Heritage</h2><p>[PLACEHOLDER – Client and clergy review required before launch.]</p>",
      },
      {
        slug: "wedding-programme-and-timeline",
        kind: "GUIDE",
        categoryId: planningCat.id,
        title: "Wedding Programme and Timeline",
        excerpt:
          "[PLACEHOLDER – replace with Teklil & Melsi timeline overview]",
        bodyHtml:
          "<h2>Morning & Church Liturgy</h2><p>[PLACEHOLDER – replace with ceremony timing structure.]</p><h2>Reception & Melsi</h2><p>[PLACEHOLDER – replace with reception flow.]</p>",
      },
      {
        slug: "baptism-planning-guide",
        kind: "GUIDE",
        categoryId: planningCat.id,
        title: "Baptism Planning Guide",
        excerpt:
          "[PLACEHOLDER – replace with 40-day and 80-day baptism planning summary]",
        bodyHtml:
          "<h2>Preparation</h2><p>[PLACEHOLDER – replace with baptism and christening planning notes.]</p>",
      },
      {
        slug: "event-planning-tips",
        kind: "ARTICLE",
        categoryId: planningCat.id,
        title: "Event Planning Tips",
        excerpt:
          "[PLACEHOLDER – replace with practical event planning tips for families]",
        bodyHtml:
          "<h2>Guest Hospitality</h2><p>[PLACEHOLDER – replace with hospitality and logistics tips.]</p>",
      },
      {
        slug: "frequently-asked-questions",
        kind: "FAQ",
        categoryId: planningCat.id,
        title: "Frequently Asked Questions",
        excerpt:
          "[PLACEHOLDER – replace with common questions about SEPHÉLIA planning services]",
        bodyHtml:
          "<h2>How far in advance should we book?</h2><p>[PLACEHOLDER – replace with official booking timeline guidance.]</p><h2>Do you work with diaspora families?</h2><p>[PLACEHOLDER – replace with diaspora coordination details.]</p>",
      },
      {
        slug: "cultural-and-religious-event-information",
        kind: "ARTICLE",
        categoryId: traditionsCat.id,
        title: "Cultural and Religious Event Information",
        excerpt:
          "[PLACEHOLDER – Client and clergy review required: cultural and religious gathering guidance]",
        bodyHtml:
          "<h2>Faith-Centered Gatherings</h2><p>[PLACEHOLDER – Client and clergy review required before launch.]</p>",
      },
    ];

    for (const r of resources) {
      const post = await prisma.blogPost.upsert({
        where: { slug: r.slug },
        update: { kind: r.kind, categoryId: r.categoryId },
        create: {
          slug: r.slug,
          kind: r.kind,
          categoryId: r.categoryId,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
      });
      await prisma.blogPostTranslation.upsert({
        where: { postId_locale: { postId: post.id, locale: "en" } },
        update: {},
        create: {
          postId: post.id,
          locale: "en",
          title: r.title,
          excerpt: r.excerpt,
          body: { html: r.bodyHtml },
        },
      });
    }
  }
}

async function main() {
  loadEnvFiles();
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    await seedDatabase(prisma);
    console.log("Database seeded successfully.");
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

const isDirectRun =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1]?.endsWith("seed.ts");

if (isDirectRun) {
  main().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
