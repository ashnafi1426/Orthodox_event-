import { renderAdminInvitationEditor } from "../editor/[id]/page";

export const dynamic = "force-dynamic";

export default async function AdminInvitationByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return renderAdminInvitationEditor(id);
}
