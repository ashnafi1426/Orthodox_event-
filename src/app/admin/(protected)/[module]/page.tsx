import { notFound } from "next/navigation";
import { EmptyState } from "@/components/admin/EmptyState";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { requireAdminPage } from "@/modules/auth/guard";
import type { AdminResource } from "@/modules/auth/permissions";

const MODULE_MAP: Record<string, { title: string; resource: AdminResource }> = {
  pages: { title: "Pages", resource: "pages" },
  services: { title: "Services", resource: "services" },
  portfolio: { title: "Portfolio", resource: "portfolio" },
  gallery: { title: "Gallery", resource: "gallery" },
  invitations: { title: "Invitations", resource: "invitations" },
  blog: { title: "Blog", resource: "blog" },
  inquiries: { title: "Inquiries", resource: "inquiries" },
  testimonials: { title: "Testimonials", resource: "testimonials" },
  languages: { title: "Languages", resource: "languages" },
  seo: { title: "SEO", resource: "seo" },
  settings: { title: "Settings", resource: "settings" },
};

export default async function AdminModulePlaceholderPage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const entry = MODULE_MAP[module];
  if (!entry) {
    notFound();
  }

  const { authorized } = await requireAdminPage("read", entry.resource);
  if (!authorized) {
    return <ForbiddenView />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-dark-espresso text-3xl font-medium">{entry.title}</h1>
      <EmptyState
        title={`${entry.title} Module`}
        description="This module is guarded by role-based access control and will be populated in the upcoming feature prompts."
      />
    </div>
  );
}
