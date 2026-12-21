import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ShortInvitationRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const invitation = await db.invitation.findFirst({
    where: { slug, deletedAt: null },
    select: { locale: true, status: true },
  });

  if (!invitation || invitation.status === "DRAFT") {
    notFound();
  }

  redirect(`/${invitation.locale}/invite/${slug}`);
}
