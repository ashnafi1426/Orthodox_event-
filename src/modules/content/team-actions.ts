"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireAdminAction } from "@/modules/auth/guard";
import type { AppLocale } from "@/modules/i18n/routing";

const teamLocaleSchema = z.object({
  name: z.string().trim().optional().default(""),
  role: z.string().trim().optional().default(""),
  bio: z.string().trim().optional().default(""),
});

const saveTeamMemberSchema = z.object({
  id: z.string().optional(),
  photo: z.string().trim().optional().default(""),
  order: z.coerce.number().int().min(0).default(0),
  visible: z.boolean().default(true),
  translations: z.object({
    en: teamLocaleSchema,
    am: teamLocaleSchema,
    om: teamLocaleSchema,
  }),
});

export async function saveTeamMemberAction(
  input: z.infer<typeof saveTeamMemberSchema>
) {
  const actor = await requireAdminAction(
    input.id ? "update" : "create",
    "pages"
  );

  const parsed = saveTeamMemberSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid team member input.",
    };
  }

  if (!parsed.data.translations.en.name || !parsed.data.translations.en.role) {
    return { ok: false, message: "English name and role are required." };
  }

  const data = parsed.data;
  const member = data.id
    ? await db.teamMember.update({
        where: { id: data.id },
        data: {
          photo: data.photo || null,
          order: data.order,
          visible: data.visible,
        },
      })
    : await db.teamMember.create({
        data: {
          photo: data.photo || null,
          order: data.order,
          visible: data.visible,
        },
      });

  for (const locale of ["en", "am", "om"] as AppLocale[]) {
    const tr = data.translations[locale];
    if (!tr.name && !tr.role) {
      if (data.id && locale !== "en") {
        await db.teamMemberTranslation.deleteMany({
          where: { memberId: member.id, locale },
        });
      }
      continue;
    }
    await db.teamMemberTranslation.upsert({
      where: { memberId_locale: { memberId: member.id, locale } },
      update: {
        name: tr.name || data.translations.en.name,
        role: tr.role || data.translations.en.role,
        bio: tr.bio || null,
      },
      create: {
        memberId: member.id,
        locale,
        name: tr.name || data.translations.en.name,
        role: tr.role || data.translations.en.role,
        bio: tr.bio || null,
      },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "TEAM_MEMBER_SAVED",
    entity: "TeamMember",
    entityId: member.id,
  });

  revalidatePath("/admin/team");
  revalidatePath("/en/about");
  revalidatePath("/am/about");
  revalidatePath("/om/about");

  return { ok: true, message: "Team member saved.", id: member.id };
}

export async function deleteTeamMemberAction(id: string) {
  const actor = await requireAdminAction("delete", "pages");
  await db.teamMember.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "TEAM_MEMBER_DELETED",
    entity: "TeamMember",
    entityId: id,
  });
  revalidatePath("/admin/team");
  return { ok: true, message: "Team member deleted." };
}
